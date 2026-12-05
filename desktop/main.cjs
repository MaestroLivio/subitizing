const { app, BrowserWindow, shell, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

let server;
let mainWindow;
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.vtt': 'text/vtt; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
};

function serve(req, res, root) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }
  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const file = path.resolve(root, rel);
  if (!file.startsWith(root + path.sep) && file !== path.join(root, 'index.html')) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  fs.stat(file, (error, stat) => {
    if (error || !stat.isFile()) {
      res.writeHead(404).end('Not found');
      return;
    }
    const type = mime[path.extname(file)] || 'application/octet-stream';
    const range = req.headers.range;
    if (range && (type === 'video/mp4' || type === 'audio/mpeg')) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match) {
        res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }).end();
        return;
      }
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
      if (start > end || start >= stat.size) {
        res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }).end();
        return;
      }
      res.writeHead(206, {
        'Content-Type': type,
        'Content-Length': end - start + 1,
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
      });
      fs.createReadStream(file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, {
      'Content-Type': type,
      'Content-Length': stat.size,
      'Accept-Ranges': type === 'video/mp4' || type === 'audio/mpeg' ? 'bytes' : 'none',
      'Cache-Control': pathname === '/data/content.json' ? 'no-cache' : 'public, max-age=0',
    });
    fs.createReadStream(file).pipe(res);
  });
}

async function startWebServer() {
  const root = app.isPackaged
    ? path.join(process.resourcesPath, 'web')
    : path.join(__dirname, 'web');
  server = http.createServer((req, res) => serve(req, res, root));
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return `http://127.0.0.1:${server.address().port}/`;
}

function openWindow(url) {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 360,
    minHeight: 520,
    title: 'Il colpo d’occhio',
    backgroundColor: '#FFF7E8',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
    if (/^https:\/\//i.test(target)) shell.openExternal(target);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, target) => {
    if (!target.startsWith(url)) {
      event.preventDefault();
      if (/^https:\/\//i.test(target)) shell.openExternal(target);
    }
  });
  mainWindow.loadURL(url);
  mainWindow.on('closed', () => { mainWindow = null; });
}

function configureUpdates() {
  if (!app.isPackaged) return;
  if (process.platform === 'darwin') {
    const checkMacRelease = async () => {
      try {
        const response = await fetch('https://api.github.com/repos/MaestroLivio/subitizing/releases/latest', {
          headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Il-colpo-docchio-updater' },
        });
        if (!response.ok) throw new Error(`GitHub API ${response.status}`);
        const release = await response.json();
        const latest = String(release.tag_name || '').replace(/^v/, '');
        const current = app.getVersion();
        const toParts = (version) => version.split(/[.+-]/).slice(0, 3).map((part) => Number(part) || 0);
        const a = toParts(latest), b = toParts(current);
        const newer = a.some((part, index) => part > b[index] && a.slice(0, index).every((n, i) => n === b[i]));
        if (!newer || !mainWindow) return;
        const choice = await dialog.showMessageBox(mainWindow, {
          type: 'info',
          title: 'Aggiornamento disponibile',
          message: `È disponibile la versione ${latest} per macOS.`,
          detail: 'Per i limiti di sicurezza di macOS, questa app non firmata non può installare l’aggiornamento da sola. Scarica e apri il nuovo DMG per aggiornare.',
          buttons: ['Scarica DMG', 'Più tardi'],
          defaultId: 0,
          cancelId: 1,
        });
        if (choice.response === 0) {
          await shell.openExternal('https://github.com/MaestroLivio/subitizing/releases/latest/download/Colpo-dOcchio-macOS-ARM64.dmg');
        }
      } catch (error) {
        console.error('macOS release check failed:', error.message);
      }
    };
    checkMacRelease();
    setInterval(checkMacRelease, 4 * 60 * 60 * 1000).unref();
    return;
  }
  if (process.platform !== 'win32') return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = false;
  autoUpdater.allowDowngrade = false;
  autoUpdater.on('update-downloaded', () => {
    autoUpdater.quitAndInstall(false, true);
  });
  autoUpdater.on('error', (error) => {
    console.error('Auto-update failed:', error.message);
  });
  autoUpdater.checkForUpdates().catch((error) => {
    console.error('Auto-update check failed:', error.message);
  });
  setInterval(() => {
    autoUpdater.checkForUpdates().catch((error) => {
      console.error('Auto-update check failed:', error.message);
    });
  }, 4 * 60 * 60 * 1000).unref();
}

app.whenReady().then(async () => {
  const url = await startWebServer();
  openWindow(url);
  configureUpdates();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) openWindow(url);
  });
}).catch((error) => {
  console.error('Could not start app:', error);
  app.quit();
});

app.on('before-quit', () => server?.close());
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
