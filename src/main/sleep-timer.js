// Sleep timer: pauses playback after N minutes. Opens a small window to set it.
const { ipcMain } = require('electron');
const config = require('./config');
const i18n = require('./i18n');
const { createDialog } = require('./dialog-window');

const MIN = 1;
const MAX = 720; // 12 h

let hooks = { icon: undefined, onFire() {}, onChange() {} };
let win = null;
let timer = null;
let endsAt = null; // timestamp (ms) or null

const isActive = () => endsAt !== null;

function pushState() {
  if (!win || win.isDestroyed()) return;
  const { t } = i18n;
  win.setTitle(t.sleepTitle);
  win.webContents.send('sleep:state', {
    endsAt,
    min: MIN,
    max: MAX,
    last: config.get('sleepLast', 30),
    strings: {
      title: t.sleepTitle, label: t.sleepLabel, unit: t.sleepUnit, start: t.sleepStart,
      stop: t.sleepStop, active: t.sleepActive, more: t.sleepMore, less: t.sleepLess
    }
  });
}

function stopTimer() {
  clearTimeout(timer);
  timer = null;
  endsAt = null;
}

function start(minutes) {
  const m = Math.min(MAX, Math.max(MIN, Math.round(Number(minutes)) || MIN));
  stopTimer();
  endsAt = Date.now() + m * 60 * 1000;
  timer = setTimeout(() => {
    stopTimer();
    hooks.onFire();
    hooks.onChange();
    pushState();
  }, m * 60 * 1000);
  config.set({ sleepLast: m });
  hooks.onChange();
  pushState();
}

function cancel() {
  stopTimer();
  hooks.onChange();
  pushState();
}

function open() {
  if (win && !win.isDestroyed()) { win.show(); win.focus(); return; }

  win = createDialog({
    page: 'sleep', preload: 'sleep', width: 340, height: 250, title: i18n.t.sleepTitle, icon: hooks.icon
  });
  win.webContents.on('did-finish-load', pushState);
  win.on('closed', () => { win = null; });
}

// hooks: { icon, onFire(), onChange() }
function init(h) {
  hooks = { ...hooks, ...h };
  // Only accept messages from our own window
  const fromUs = (e) => win && !win.isDestroyed() && e.sender === win.webContents;
  ipcMain.on('sleep:start', (e, minutes) => { if (fromUs(e)) start(minutes); });
  ipcMain.on('sleep:cancel', (e) => { if (fromUs(e)) cancel(); });
}

module.exports = { init, open, cancel, isActive, refresh: pushState };
