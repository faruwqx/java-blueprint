// Google Fonts'tan yazı tiplerini ve OFL lisans metinlerini fonts/ klasörüne indirir.
// fonts/fonts.css zaten varsa hiçbir şey yapmaz. İnternet yoksa build.js Google Fonts bağlantısına düşer.
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'fonts');
if (fs.existsSync(path.join(dir, 'fonts.css'))) { console.log('fonts/ hazır, indirme atlandı'); process.exit(0); }

const CSS = 'https://fonts.googleapis.com/css2?family=Architects+Daughter&family=B612+Mono:wght@400;700&family=B612:wght@400;700&family=Allura&display=swap';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const LICENSES = ['architectsdaughter', 'b612', 'b612mono', 'allura'];

(async () => {
  fs.mkdirSync(dir, { recursive: true });
  let css = await (await fetch(CSS, { headers: { 'User-Agent': UA } })).text();
  const urls = [...new Set([...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map((m) => m[1]))];
  for (const [i, u] of urls.entries()) {
    const name = `f${i}.woff2`;
    fs.writeFileSync(path.join(dir, name), Buffer.from(await (await fetch(u)).arrayBuffer()));
    css = css.split(u).join(name);
  }
  for (const f of LICENSES) {
    const r = await fetch(`https://raw.githubusercontent.com/google/fonts/main/ofl/${f}/OFL.txt`);
    if (r.ok) fs.writeFileSync(path.join(dir, `OFL-${f}.txt`), await r.text());
    else console.warn('lisans indirilemedi:', f, r.status);
  }
  fs.writeFileSync(path.join(dir, 'fonts.css'), css);
  console.log(`fonts/ yazıldı: ${urls.length} yazı tipi dosyası`);
})().catch((e) => { console.warn('yazı tipleri indirilemedi, Google Fonts bağlantısı kullanılacak:', e.message); });
