// src/page.html tek kaynaktır. Bu betik ondan iki çıktı üretir:
//   index.html  -> exe için, yazı tipleri fonts/ klasöründen (internetsiz çalışır)
//   --artifact <yol> verilirse: claude.ai sayfası için sarmalayıcısız kopya
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'src', 'page.html'), 'utf8');

const googleFonts = /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\r?\n<link href="https:\/\/fonts\.googleapis\.com\/css2\?[^"]+" rel="stylesheet">/;
if (!googleFonts.test(page)) throw new Error('Google Fonts bağlantısı src/page.html içinde bulunamadı');
const hasLocalFonts = fs.existsSync(path.join(root, 'fonts', 'fonts.css'));
const body = hasLocalFonts ? page.replace(googleFonts, '<link rel="stylesheet" href="fonts/fonts.css">') : page;

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body>
${body}
</body>
</html>
`;
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log(`index.html yazıldı (${hasLocalFonts ? 'yerel yazı tipleri' : 'Google Fonts'})`);

const i = process.argv.indexOf('--artifact');
if (i > -1 && process.argv[i + 1]) {
  fs.writeFileSync(process.argv[i + 1], page);
  console.log('artifact kopyası yazıldı:', process.argv[i + 1]);
}
