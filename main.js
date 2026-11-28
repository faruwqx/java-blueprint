const { app, BrowserWindow, shell, screen } = require('electron');
const path = require('path');
const fs = require('fs');

// Aynı anda tek pencere: iki kopya açılırsa ilerleme kaydı birbirinin üstüne yazılabilir.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let win = null;
  const stateFile = () => path.join(app.getPath('userData'), 'window.json');
  const readState = () => {
    try { return JSON.parse(fs.readFileSync(stateFile(), 'utf8')); } catch { return {}; }
  };
  // Kayıtlı konum artık bağlı olmayan bir ekrandaysa varsayılan boyuta dön.
  const onScreen = (b) => b && screen.getAllDisplays().some(({ workArea: a }) =>
    b.x < a.x + a.width - 80 && b.x + b.width > a.x + 80 && b.y >= a.y - 20 && b.y < a.y + a.height - 80);

  function create() {
    const st = readState();
    const bounds = onScreen(st.bounds) ? st.bounds : { width: 1280, height: 900 };
    win = new BrowserWindow({
      ...bounds,
      minWidth: 420,
      minHeight: 500,
      show: false,
      backgroundColor: '#0b0f16',
      autoHideMenuBar: true,
      title: 'Java Ustalık Planı',
      icon: path.join(__dirname, 'build', 'icon.ico'),
      webPreferences: { spellcheck: false },
    });
    if (st.maximized) win.maximize();
    win.setMenu(null);
    win.once('ready-to-show', () => win.show());
    win.loadFile(path.join(__dirname, 'index.html'));

    // Dış bağlantılar (YouTube, MOOC.fi) uygulamanın içinde değil, varsayılan tarayıcıda açılır.
    const openOutside = (url) => { if (/^https:\/\//i.test(url)) shell.openExternal(url); };
    win.webContents.setWindowOpenHandler(({ url }) => { openOutside(url); return { action: 'deny' }; });
    win.webContents.on('will-navigate', (e, url) => {
      if (!url.startsWith('file:')) { e.preventDefault(); openOutside(url); }
    });

    win.on('close', () => {
      try {
        fs.writeFileSync(stateFile(), JSON.stringify({ bounds: win.getNormalBounds(), maximized: win.isMaximized() }));
      } catch { /* pencere konumu kaydedilemezse bir sonraki açılışta varsayılan boyut kullanılır */ }
    });
    win.on('closed', () => { win = null; });
  }

  app.on('second-instance', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.focus();
  });
  app.whenReady().then(create);
  app.on('window-all-closed', () => app.quit());
}
