const { app, BrowserWindow, net, protocol } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const gameOrigin = 'oujou://game';
const gameDirectory = path.join(__dirname, 'game');

protocol.registerSchemesAsPrivileged([
  { scheme: 'oujou', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

function serveGame(request) {
  const url = new URL(request.url);
  if (url.host !== 'game' || request.method !== 'GET') return new Response(null, { status: 404 });
  const asset = path.resolve(gameDirectory, `.${decodeURIComponent(url.pathname)}`);
  if (!asset.startsWith(gameDirectory + path.sep)) return new Response(null, { status: 404 });
  return net.fetch(pathToFileURL(asset).href);
}

function openGame() {
  const window = new BrowserWindow({
    title: '王城決戦',
    width: 1080,
    height: 900,
    minWidth: 540,
    minHeight: 640,
    autoHideMenuBar: true,
    backgroundColor: '#111822',
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(gameOrigin + '/')) event.preventDefault();
  });
  window.loadURL(gameOrigin + '/index.html');
  return window;
}

if (app.requestSingleInstanceLock()) {
  app.on('second-instance', () => {
    const window = BrowserWindow.getAllWindows()[0];
    if (!window) return;
    if (window.isMinimized()) window.restore();
    window.focus();
  });
  app.whenReady().then(() => {
    protocol.handle('oujou', serveGame);
    openGame();
  });
  app.on('window-all-closed', () => app.quit());
} else {
  app.quit();
}
