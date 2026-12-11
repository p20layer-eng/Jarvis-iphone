# Jarvis iPhone

Mac'teki Jarvis'in telefon hâli; görünüm ve renk aynı, telefona göre dizildi. Sunucu yok: dosyalar GitHub Pages'te durur.

## Kurulum (Jarvis iPhone ile aynı)
1. github.com'da ücretsiz hesap > yeni **Public** depo `jarvis` > **Add file > Upload files**.
2. Bu klasördeki 5 dosyayı yükle: index.html, app.js, shim.js, manifest.webmanifest, icon.png > Commit.
3. Settings > Pages > Branch main, / (root) > Save. Adres: https://KULLANICIADIN.github.io/jarvis/
4. Safari'de aç > Paylaş > Ana Ekrana Ekle. Ayarlar'a Gemini anahtarını gir. Mikrofon/kamera için İzin Ver.
(Güncelleme: dosyaların üzerine yaz, eski simgeyi sil, yeniden ekle.) API anahtarını hiçbir dosyaya yazma.

## Haber ağı
Haber ağı düğmesi veya "haber ağını aç": 9 bölüm (son dakika, dünya, teknoloji, spor, savaş, doğa, ekonomi, bilim, sağlık), kartlar parmakla kaydırılır, karta dokununca ayrıntı.
Kamera açıksa el takibi denenir (MediaPipe internetten yüklenir); olmazsa dokunmayla kullan.
Haberler Google Haberler + Bing Haberler RSS'inden, **üçüncü taraf ücretsiz CORS aktarıcıları** (allorigins, corsproxy, codetabs) üzerinden gelir; bunlar yavaşlayabilir, sınırlayabilir veya kapanabilir. Haber başlıkları doğrulanmamış kaynaktır.

## Telefonda olanlar
Sesli sohbet, kamera, hava durumu, sayaç, hafıza ve rutinler, dosya ekleme (resim, PDF, Word, PowerPoint, Excel, metin), büyük metin dosyaları (50 GB'a kadar parça parça), Google araması.

## Telefonda olmayanlar
Mac kontrolü, dosya/klasör gezme, Takvim/Anımsatıcılar, haber merkezi/kur paneli, kütüphane/ev/stüdyo ekranları, alkış ile uyandırma (iPhone'da denenmedi).

## Sınırlar
Arka planda veya kilitli ekranda dinlemez, sayaç uyaramaz. İnternet gerekir. Gemini ücretsiz kota sınırı geçerlidir.
