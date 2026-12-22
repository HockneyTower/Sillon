const {
  app, BrowserWindow, Notification, ipcMain, nativeImage, powerSaveBlocker, screen, shell
} = require('electron');
const path = require('path');

const config = require('./config');
const i18n = require('./i18n');
const autostart = require('./autostart');
const updater = require('./updater');
const sleepTimer = require('./sleep-timer');
const about = require('./about');
const { createMpris } = require('./mpris');
const { createTray } = require('./tray');

const QOBUZ_URL = 'https://play.qobuz.com';
const RETRY_MS = 10000;
const ICON = nativeImage.createFromPath(path.join(__dirname, '..', '..', 'assets', 'icon.png'));

// --- Chromium flags (must be set before the app is ready) ---
app.commandLine.appendSwitch('ozone-platform-hint', 'auto'); // native Wayland when available
app.commandLine.appendSwitch('enable-features', 'WaylandWindowDecorations');
// We expose our own MPRIS player: turn off Chromium's built-in one (duplicate player, double media keys)
app.commandLine.appendSwitch('disable-features', 'MediaSessionService,HardwareMediaKeyHandling');
if ((process.env.XDG_CURRENT_DESKTOP || '').includes('KDE')) {
  app.commandLine.appendSwitch('password-store', 'kwallet6'); // keep the login session on KDE
}

let win = null;
let tray = null;
let mpris = null;
let quitting = false;
let state = { playing: false, title: '', artist: [] }; // last snapshot sent by the page

const send = (channel, ...args) => {
  if (win && !win.isDestroyed()) win.webContents.send(channel, ...args);
};

function isQobuz(url) {
  try {
    const host = new URL(url).hostname;
    return host === 'qobuz.com' || host.endsWith('.qobuz.com');
  } catch { return false; }
}

function showWindow() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function quit() {
  quitting = true;
  app.quit();
}

// ---------------------------------------------------------------- window

function isOnScreen(b) {
  if (!b || typeof b.x !== 'number' || typeof b.y !== 'number') return false;
  return screen.getAllDisplays().some((d) => {
    const a = d.workArea;
    return b.x >= a.x && b.y >= a.y && b.x + 100 <= a.x + a.width && b.y + 100 <= a.y + a.height;
  });
}

function offlinePage() {
  const { t } = i18n;
  const html = `<!doctype html><meta charset="utf-8"><title>${app.name}</title>
<style>html,body{height:100%;margin:0;background:#14161a;color:#e8e8e8;font:16px system-ui,sans-serif}
body{display:grid;place-content:center;text-align:center;gap:.5rem}h1{font-size:1.4rem;margin:0}p{margin:0;opacity:.7}</style>
<h1>${t.offlineTitle}</h1><p>${t.offlineMsg}</p>`;
  return 'data:text/html;charset=utf-8,' + encodeURIComponent(html);
}

function createWindow(startHidden) {
  const saved = config.get('bounds', {});
  const bounds = isOnScreen(saved) ? saved : {};

  win = new BrowserWindow({
    width: bounds.width || 1200,
    height: bounds.height || 800,
    x: bounds.x,
    y: bounds.y,
    minWidth: 900,
    minHeight: 600,
    show: !startHidden,
    icon: ICON,
    title: app.name,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'qobuz.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  if (config.get('maximized', false)) win.maximize();

  // Remember size / position / maximized state
  let saveTimer;
  const saveState = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (!win || win.isDestroyed() || !win.isVisible()) return;
      config.set({ bounds: win.getNormalBounds(), maximized: win.isMaximized() });
    }, 500);
  };
  for (const ev of ['resize', 'move', 'maximize', 'unmaximize']) win.on(ev, saveState);

  // Closing the window hides it to the tray (default) or quits, depending on the setting
  win.on('close', (e) => {
    if (quitting) return;
    if (config.get('closeToTray', true)) { e.preventDefault(); win.hide(); }
    else quit();
  });

  // Anything that is not Qobuz opens in the default browser
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (isQobuz(url)) return;
    e.preventDefault();
    if (/^https?:/i.test(url)) shell.openExternal(url);
  });

  // Offline: show a small page and retry until Qobuz answers
  let retryTimer;
  win.webContents.on('did-fail-load', (_e, code, _desc, url, isMainFrame) => {
    if (!isMainFrame || code === -3 || !isQobuz(url)) return; // -3 = navigation cancelled
    win.loadURL(offlinePage()).catch(() => {});
    clearTimeout(retryTimer);
    retryTimer = setTimeout(loadQobuz, RETRY_MS);
  });
  win.webContents.on('did-finish-load', () => {
    if (win.webContents.getURL().startsWith(QOBUZ_URL)) clearTimeout(retryTimer);
  });

  loadQobuz();
}

function loadQobuz() {
  if (win && !win.isDestroyed()) win.loadURL(QOBUZ_URL).catch(() => {});
}

// ---------------------------------------------------------------- playback state

let powerBlocker = null;
function updatePowerSave() {
  const want = state.playing && config.get('keepAwake', true);
  if (want && powerBlocker === null) {
    powerBlocker = powerSaveBlocker.start('prevent-app-suspension');
  } else if (!want && powerBlocker !== null) {
    powerSaveBlocker.stop(powerBlocker);
    powerBlocker = null;
  }
}

let lastTrack = null;
function notifyTrackChange() {
  const key = `${state.title}|${state.artist.join(', ')}`;
  const changed = lastTrack !== null && key !== lastTrack;
  lastTrack = key;
  if (!changed || !state.title || !config.get('notifs', false)) return;
  if (win && win.isVisible()) return;
  new Notification({
    title: state.title,
    body: state.artist.join(', ') || app.name,
    icon: ICON,
    silent: true
  }).show();
}

function updateTooltip() {
  if (!tray) return;
  const track = state.title ? [state.title, state.artist[0]].filter(Boolean).join(' – ') : app.name;
  tray.setToolTip(state.playing ? track : `${app.name} — ${i18n.t.paused}`);
}

ipcMain.on('player-state', (_e, s) => {
  state = { ...s, artist: s.artist || [] };
  if (mpris) mpris.update(state);
  updatePowerSave();
  notifyTrackChange();
  updateTooltip();
});
ipcMain.on('player-position', (_e, sec) => { if (mpris) mpris.setPosition(sec); });
ipcMain.on('player-seeked', (_e, sec) => { if (mpris) mpris.seeked(sec); });

// ---------------------------------------------------------------- start

function setLang(choice) {
  config.set({ lang: choice });
  i18n.setLanguage(choice, app.getLocale());
  tray.rebuild();
  sleepTimer.refresh();
  about.refresh();
  updateTooltip();
}

function start() {
  config.load();
  i18n.setLanguage(config.get('lang', 'system'), app.getLocale());
  if (ICON.isEmpty()) console.warn('assets/icon.png not found');

  mpris = createMpris({
    identity: app.name,
    onAction: (name) => send('action', name),
    onSeek: (sec) => send('seek', sec),
    onSetPosition: (sec) => send('position', sec),
    onVolume: (v) => send('volume', v),
    onRaise: showWindow,
    onQuit: quit
  });

  createWindow(process.argv.includes('--hidden'));

  about.init({ icon: ICON });
  sleepTimer.init({
    icon: ICON,
    onFire: () => send('action', 'pause'),
    onChange: () => { if (tray) tray.rebuild(); }
  });

  tray = createTray(ICON, {
    appName: app.name,
    show: showWindow,
    action: (name) => send('action', name),
    openAbout: about.open,
    openSleep: sleepTimer.open,
    cancelSleep: sleepTimer.cancel,
    sleepActive: sleepTimer.isActive,
    closeToTray: () => config.get('closeToTray', true),
    setCloseToTray: (v) => config.set({ closeToTray: v }),
    lang: () => config.get('lang', 'system'),
    setLang,
    notifs: () => config.get('notifs', false),
    setNotifs: (v) => config.set({ notifs: v }),
    keepAwake: () => config.get('keepAwake', true),
    setKeepAwake: (v) => { config.set({ keepAwake: v }); updatePowerSave(); },
    autostart: autostart.isEnabled,
    setAutostart: autostart.set,
    checkUpdates: () => updater.checkNow(),
    quit
  });

  updater.setup({
    getWindow: () => win,
    onProgress: (pct) => tray.setToolTip(i18n.fmt(i18n.t.updating, pct))
  });
  autostart.refresh();
}

if (!app.requestSingleInstanceLock()) {
  app.exit(0); // another instance is already running
} else {
  app.on('second-instance', showWindow);
  app.on('before-quit', () => { quitting = true; });
  app.on('window-all-closed', () => {}); // keep running in the tray
  app.whenReady().then(start);
}
