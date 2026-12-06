/* Jarvis iPhone köprüsü: Mac uygulamasındaki "native" arayüzünü tarayıcıda taklit eder. Sunucu yok; her şey telefonda çalışır. */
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
      const tc = await (await doc.getPage(i)).getTextContent(); let line = '', out = '';
      for (const it of tc.items) { out += it.str; out += it.hasEOL ? '\n' : ' '; }
      pages.push(out.trim()); total += out.length; if (total > 4e6) break;
    }
    return { kind: 'pdf', pages, pageCount: doc.numPages };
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
      case 'quit': location.href = 'about:blank'; return true;
      default: throw new Error('Bu özellik iPhone sürümünde yok');
    }
  } } } };
})();
