# Jarvis iPhone (son sürüm)

Mac'teki Jarvis'in telefonda çalışabilen hâli. Görünüm aynı mavi Jarvis; telefona göre dizildi.

## Güncelleme (eski Jarvis iPhone dosyalarını yüklediysen)
1. GitHub'da `jarvis` deponu aç. **Add file > Upload files**.
2. Bu klasördeki 5 dosyayı sürükle: `index.html`, `app.js`, `shim.js`, `manifest.webmanifest`, `icon.png`
   (eskilerin üzerine yazılır; `shim.js` yenidir). **Commit changes**.
3. 2–3 dakika bekle. iPhone'da eski Jarvis simgesini ana ekrandan sil, Safari'de adresi yeniden aç, tekrar **Ana Ekrana Ekle**.
   (Eski sürüm önbellekte kalırsa bu adım gerekir.) Anahtar yeniden istenebilir.

## İlk kurulum
Depo + GitHub Pages kurulumu eskisiyle aynı: github.com'da ücretsiz hesap > yeni **Public** depo `jarvis` >
5 dosyayı yükle > Settings > Pages > Branch `main`, `/ (root)` > Save.
Adres: https://KULLANICIADIN.github.io/jarvis/
Safari'de aç > Paylaş > Ana Ekrana Ekle. Ayarlar'a Gemini anahtarını gir. Mikrofon/kamera için İzin Ver.
API anahtarını hiçbir dosyaya yazma. Aynı GitHub hesabındaki başka siteler aynı adres alanını paylaşır; güvenmediğin kod yayınlama.

## Telefonda olanlar
- Sesli sohbet, kamera ("bak"), hava durumu, sayaç, yazarak komut
- Hafıza (hatırla/unut) ve rutinler; kaydetmeden önce telefon sana sorar
- Dosya ekleme: resim, PDF*, Word, PowerPoint, Excel, CSV, metin
- **Büyük metin dosyaları** (CSV, günlük, JSON, txt): 50 GB'a kadar parça parça okunur ve aranır (dosya telefonda kalır, yalnızca ilgili parçalar yapay zekâya gider)
- Google araması (Gemini'nin kendi aracı; varsayılan açık, Ayarlar'dan kapatılır)

\* PDF okuyucu internetten (cdnjs) yüklenir; yüklenemezse PDF okunamaz.

## Telefonda olmayanlar (iPhone izin vermiyor veya sunucu gerekir)
Mac kontrolü, dosya/klasör gezme, panoya erişim, Takvim/Anımsatıcılar, haber ağı ve el hareketleri,
alkış/şıklatma ile uyandırma (kodu var ama iPhone Safari’de denenmedi, güvenme), büyük PDF/Excel (50 GB'lık),
sistem göstergeleri, harita.

## Sınırlar
- Uygulama arka plandayken veya ekran kilitliyken dinlemez, sayaç uyaramaz. İnternet gerekir.
- Gemini'nin ücretsiz kullanım sınırı geçerlidir.
