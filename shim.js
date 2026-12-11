/* iPhone köprüsü: Mac uygulamasındaki "native" arayüzünü tarayıcıda taklit eder. Sunucu yok; her şey telefonda çalışır. */
window.HAMAK_WEB = true;
(function () {
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', PDFW = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  let pdfReady = null;
  function loadPdf() {
    pdfReady = pdfReady || (async () => {
      await new Promise((ok, no) => { const s = document.createElement('script'); s.src = PDFJS; s.onload = ok; s.onerror = () => no(new Error('PDF okuyucu internetten yüklenemedi')); document.head.append(s); });
      const w = await (await fetch(PDFW)).text();
      pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([w], { type: 'text/javascript' }));
      return pdfjsLib;
    })().catch(e => { pdfReady = null; throw e; });
    return pdfReady;
  }
  async function pdfText(m) {
    const lib = await loadPdf(), bin = atob(m.data), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const doc = await lib.getDocument({ data: bytes }).promise, pages = []; let total = 0;
    for (let i = 1; i <= doc.numPages; i++) {
      const tc = await (await doc.getPage(i)).getTextContent(); let out = '';
      for (const it of tc.items) { out += it.str; out += it.hasEOL ? '\n' : ' '; }
      pages.push(out.trim()); total += out.length; if (total > 4e6) break;
    }
    return { kind: 'pdf', pages, pageCount: doc.numPages };
  }
  /* --- Haber akışları: Google Haberler ve Bing Haberler RSS'i, CORS aktarıcıları üzerinden --- */
  const SECTIONS = { gundem: ['', 'son dakika'], dunya: ['topic:WORLD', 'dünya haberleri'], teknoloji: ['topic:TECHNOLOGY', 'teknoloji'], spor: ['topic:SPORTS', 'spor'], savas: ['savaş OR çatışma OR ateşkes when:3d', 'savaş son dakika'], doga: ['deprem OR sel OR "orman yangını" OR kasırga OR yanardağ when:3d', 'deprem sel yangın'], ekonomi: ['topic:BUSINESS', 'ekonomi'], bilim: ['topic:SCIENCE', 'bilim uzay'], saglik: ['topic:HEALTH', 'sağlık'] };
  const RELAYS = [u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u), u => 'https://corsproxy.io/?url=' + encodeURIComponent(u), u => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(u)];
  async function fetchXml(url) {
    for (const relay of RELAYS) {
      try {
        const ac = new AbortController(), t = setTimeout(() => ac.abort(), 9000);
        const res = await fetch(relay(url), { signal: ac.signal, cache: 'no-store' }); clearTimeout(t);
        if (!res.ok) continue;
        const text = await res.text();
        if (/<rss|<feed/i.test(text)) return new DOMParser().parseFromString(text, 'text/xml');
      } catch (e) { /* sıradaki aktarıcı */ }
    }
    throw new Error('akış alınamadı');
  }
  const plain = html => { const d = new DOMParser().parseFromString(String(html || ''), 'text/html'); return (d.body.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 400); };
  const tagText = (el, name) => { const n = el.getElementsByTagName(name)[0]; return n ? (n.textContent || '').trim() : ''; };
  function parseFeed(doc, google) {
    return [...doc.getElementsByTagName('item')].slice(0, 30).map(it => {
      const link = tagText(it, 'link');
      return { title: tagText(it, 'title'), url: link, summary: plain(tagText(it, 'description')), date: Date.parse(tagText(it, 'pubDate')) || 0,
        source: tagText(it, 'source') || tagText(it, 'News:Source'), image: google ? '' : tagText(it, 'News:Image'), via: google ? 'Google Haberler' : 'Bing Haberler' };
    }).filter(x => x.title && /^https:\/\//.test(x.url));
  }
  async function news(m) {
    const sec = SECTIONS[m.section]; if (!sec) throw new Error('Bilinmeyen haber bölümü');
    const market = 'hl=tr&gl=TR&ceid=TR:tr', g = sec[0], gUrl = !g ? 'https://news.google.com/rss?' + market : g.startsWith('topic:') ? 'https://news.google.com/rss/headlines/section/topic/' + g.slice(6) + '?' + market : 'https://news.google.com/rss/search?q=' + encodeURIComponent(g) + '&' + market;
    const bUrl = 'https://www.bing.com/news/search?format=rss&q=' + encodeURIComponent(sec[1]) + '&setlang=tr&cc=TR&count=30';
    const rs = await Promise.allSettled([fetchXml(gUrl).then(d => parseFeed(d, true)), fetchXml(bUrl).then(d => parseFeed(d, false))]);
    const items = rs.flatMap(r => r.status === 'fulfilled' ? r.value : []);
    if (!items.length) throw new Error('Haber alınamadı. Telefonun internetini ve ücretsiz CORS aktarıcılarının çalıştığını kontrol et.');
    return { items, problems: rs.filter(r => r.status === 'rejected').map(() => 'bir akış alınamadı') };
  }
/* --- MediaPipe Hands (tarayıcıda, internetten yüklenir) --- */
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  let landmarker = null, loading = null;
  async function getLandmarker() {
    if (landmarker) return landmarker;
    loading = loading || (async () => {
      const mod = await import(MP + '/vision_bundle.mjs');
      const files = await mod.FilesetResolver.forVisionTasks(MP + '/wasm');
      const make = delegate => mod.HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', delegate }, runningMode: 'IMAGE', numHands: 2 });
      try { landmarker = await make('GPU'); } catch { landmarker = await make('CPU'); }
      return landmarker;
    })().catch(e => { loading = null; throw e; });
    return loading;
  }
  const NAMES = ['wrist', 'thumbCMC', 'thumbMP', 'thumbIP', 'thumbTip', 'indexMCP', 'indexPIP', 'indexDIP', 'indexTip', 'middleMCP', 'middlePIP', 'middleDIP', 'middleTip', 'ringMCP', 'ringPIP', 'ringDIP', 'ringTip', 'littleMCP', 'littlePIP', 'littleDIP', 'littleTip'];
  async function handPose(m) {
    const lm = await getLandmarker();
    const img = new Image(); img.src = 'data:image/jpeg;base64,' + m.data; await img.decode();
    const res = lm.detect(img), hands = (res.landmarks || []).slice(0, 2).map(h => Object.fromEntries(NAMES.map((n, i) => [n, [h[i].x, h[i].y, 1]])));
    return hands.length ? { found: true, hands } : { found: false, hands: [] };
  }
  
  const K = 'j_apikey';
  window.webkit = { messageHandlers: { native: { postMessage: async m => {
    switch (m.cmd) {
      case 'loadKey': return localStorage.getItem(K) || '';
      case 'saveKey': localStorage.setItem(K, m.key || m.value || ''); return true;
      case 'approveSave': if (!confirm('Kaydedilsin mi?\n\n' + String(m.detail || '').slice(0, 400))) throw new Error('Kullanıcı reddetti'); return true;
      case 'taint': case 'taintWeb': return true;
      case 'stats': return {};
      case 'agenda': return { events: [], reminders: [] };
      case 'deviceInfo': return { name: 'iPhone', note: 'Telefondaki tarayıcı uygulaması' };
      case 'openURL': case 'webOpen': { const u = new URL(m.url); if (u.protocol !== 'https:') throw new Error('Yalnızca https'); window.open(u.href, '_blank', 'noopener'); return { ok: true }; }
      case 'pdfText': return pdfText(m);
      case 'news': return news(m);
      case 'newsImage': return null;
      case 'handPose': return handPose(m);
      case 'quit': location.href = 'about:blank'; return true;
      default: throw new Error('Bu özellik iPhone sürümünde yok');
    }
  } } } };
})();
