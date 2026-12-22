// "About" window: version, license, credits, link to the third-party licenses.
const { app, ipcMain, shell } = require('electron');
const path = require('path');
const i18n = require('./i18n');
const { createDialog } = require('./dialog-window');
const pkg = require('../../package.json');

const COPYRIGHT_YEAR = 2026;

let win = null;
let icon = null;

const licensesFile = () => (app.isPackaged
  ? path.join(process.resourcesPath, 'THIRD_PARTY_LICENSES.txt')
  : path.join(app.getAppPath(), 'build', 'THIRD_PARTY_LICENSES.txt'));

function pushInfo() {
  if (!win || win.isDestroyed()) return;
  const { t } = i18n;
  win.setTitle(t.aboutTitle);
  win.webContents.send('about:info', {
    name: app.name,
    version: app.getVersion(),
    icon: icon && !icon.isEmpty() ? icon.toDataURL() : '',
    copyright: `© ${COPYRIGHT_YEAR} ${pkg.author}`,
    homepage: pkg.homepage,
    licenseUrl: `${pkg.homepage}/blob/main/LICENSE`,
    strings: {
      tagline: t.aboutTagline, disclaimer: t.aboutDisclaimer, license: t.aboutLicense,
      source: t.aboutSource, credits: t.aboutCredits, iconCredit: t.aboutIconCredit,
      builtWith: t.aboutBuiltWith, licenses: t.aboutLicensesBtn
    }
  });
}

function open() {
  if (win && !win.isDestroyed()) { win.show(); win.focus(); return; }
  win = createDialog({ page: 'about', preload: 'about', width: 400, height: 470, title: i18n.t.aboutTitle, icon });
  win.webContents.on('did-finish-load', pushInfo);
  win.on('closed', () => { win = null; });
}

// opts: { icon: nativeImage }
function init(opts) {
  icon = opts.icon;
  ipcMain.on('about:licenses', (e) => {
    if (!win || win.isDestroyed() || e.sender !== win.webContents) return;
    shell.openPath(licensesFile()).then((err) => { if (err) console.error('[about] cannot open licenses:', err); });
  });
}

module.exports = { init, open, refresh: pushInfo };
