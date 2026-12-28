const { app, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
const i18n = require('./i18n');

let getWindow = () => null;
let manualCheck = false;

// Only attach the dialog to the window when it is visible (the app lives in the tray).
function box(opts) {
  const win = getWindow();
  return win && !win.isDestroyed() && win.isVisible()
    ? dialog.showMessageBox(win, opts)
    : dialog.showMessageBox(opts);
}

function setup({ getWindow: gw, onProgress }) {
  getWindow = gw;
  if (!app.isPackaged) return; // disabled with `npm start`

  autoUpdater.autoDownload = false;

  autoUpdater.on('update-available', (info) => {
    manualCheck = false;
    const { t, fmt } = i18n;
    box({ type: 'info', title: t.upTitle, message: fmt(t.upMsg, info.version), detail: t.upDetail,
      buttons: [t.dl, t.later], defaultId: 0, cancelId: 1 })
      .then(({ response }) => { if (response === 0) autoUpdater.downloadUpdate().catch(() => {}); });
  });

  autoUpdater.on('update-not-available', () => {
    if (!manualCheck) return;
    manualCheck = false;
    box({ type: 'info', title: i18n.t.upToDateTitle, message: i18n.t.upToDate });
  });

  autoUpdater.on('download-progress', (p) => onProgress(Math.round(p.percent)));

  autoUpdater.on('update-downloaded', (info) => {
    const { t, fmt } = i18n;
    box({ type: 'info', title: t.readyTitle, message: fmt(t.readyMsg, info.version), detail: t.readyDetail,
      buttons: [t.restart, t.later], defaultId: 0, cancelId: 1 })
      .then(({ response }) => { if (response === 0) autoUpdater.quitAndInstall(); });
  });

  autoUpdater.on('error', (err) => {
    console.error('[updater]', err);
    if (!manualCheck) return; // stay silent for the automatic check at launch
    manualCheck = false;
    const firstLine = String((err && err.message) || err).split('\n')[0].slice(0, 200);
    box({ type: 'warning', title: i18n.t.checkErrTitle, message: i18n.t.checkErrTitle, detail: firstLine });
  });

  autoUpdater.checkForUpdates().catch(() => {});
}

function checkNow() {
  if (!app.isPackaged) {
    box({ type: 'info', title: i18n.t.upTitle, message: i18n.t.devOnly });
    return;
  }
  manualCheck = true;
  autoUpdater.checkForUpdates().catch(() => {});
}

module.exports = { setup, checkNow };
