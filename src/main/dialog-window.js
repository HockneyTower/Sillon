const { BrowserWindow, shell } = require('electron');
const path = require('path');

const srcDir = path.join(__dirname, '..');

// Small fixed-size window showing one of our local pages: src/renderer/<page>/index.html
// with the preload script src/preload/<preload>.js
function createDialog({ page, preload, width, height, title, icon }) {
  const win = new BrowserWindow({
    width,
    height,
    useContentSize: true,
    center: true,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    autoHideMenuBar: true,
    show: false,
    icon,
    title,
    webPreferences: {
      preload: path.join(srcDir, 'preload', `${preload}.js`),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.setMenu(null);
  win.loadFile(path.join(srcDir, 'renderer', page, 'index.html'));
  win.once('ready-to-show', () => win.show());

  // Links always open in the default browser, never inside the dialog
  const openExternal = (url) => { if (/^https:/i.test(url)) shell.openExternal(url); };
  win.webContents.setWindowOpenHandler(({ url }) => { openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { e.preventDefault(); openExternal(url); });

  return win;
}

module.exports = { createDialog };
