# Java Ustalık Planı

Java öğrenirken ilerlemeni takip etmek için hazırlanmış, mühendislik çizimi (blueprint) görünümlü bir masaüstü uygulaması. Windows için tek tıkla açılan bir exe olarak gelir; aynı sayfa tarayıcıda da çalışır.

## Ne var içinde

- **17 fazlık plan, 150 parça.** Faz 1–10, Bro Code'un ücretsiz [Java Full Course 2025](https://www.youtube.com/watch?v=xTtL8E4LzTQ) videosunun 71 bölümünü videodaki sırayla izler. Videodaki 16 proje bölümü ◆ ile işaretli.
- **Videoya tek tıkla gitme.** Her konunun yanındaki `▶ 00:10:58 · 21 dk` bağlantısı videoyu tam o dakikadan açar.
- **Pratik fazı.** Helsinki Üniversitesi'nin ücretsiz [MOOC.fi Java Programming](https://java-programming.mooc.fi/) kursunun 14 bölümünün egzersizleri, her biri ilgili bölüme bağlı.
- **EK fazlar.** Videonun kapsamadığı konular: modern Java, eşzamanlılık ve JVM, test araçları, veritabanı ve Spring Boot, algoritmalar, mimari.
- **Takip.** Her parça için bekliyor / devam / tamam durumu ve not. Çalışma günlüğü, üst üste gün serisi, son 14 günün grafiği ve günlük temponuza göre tahmini bitiş tarihi.
- **Yedekleme.** İlerlemeyi panoya kopyalayıp başka bir bilgisayara aktarabilirsin.

## İndir

[Releases](../../releases) sayfasından `Java-Ustalik-Plani-win-x64.zip` dosyasını indir, bir klasöre çıkar ve `Java Blueprint.exe`'yi çalıştır. Klasördeki dosyalar exe ile birlikte durmalı; masaüstüne exe'nin kısayolunu koyabilirsin.

İmzasız bir uygulama olduğu için Windows ilk açılışta "Windows bilgisayarınızı korudu" uyarısı gösterebilir: **Ek bilgi → Yine de çalıştır**.

İlerleme bilgisayarında, `%APPDATA%\java-blueprint` klasöründe saklanır. Hiçbir yere gönderilmez.

## Kaynaktan derleme

Node.js 20 veya üstü gerekir.

```powershell
npm install
npm start          # uygulamayı geliştirme modunda açar
npm run package    # dist/ altına Windows exe'sini üretir
```

Sayfanın tek kaynağı `src/page.html` dosyasıdır. `scripts/build.js` ondan `index.html`'i üretir, `scripts/fetch-fonts.js` yazı tiplerini çevrimdışı kullanım için indirir, `scripts/icon.js` uygulama simgesini çizer.

## Telif ve lisans

Kod MIT lisanslıdır (`LICENSE`). Video ve kurs içerikleri sahiplerine aittir; bu depo yalnızca onlara bağlantı verir ve bölüm başlıklarını listeler. Yazı tipleri (Architects Daughter, B612, B612 Mono, Allura) SIL Open Font License altındadır; lisans metinleri derleme sırasında `fonts/` klasörüne indirilir.
