// Runs inside the Qobuz web player (sandboxed, context-isolated).
// Reads what is playing and reports it to main.js; executes the commands main.js sends back.
const { contextBridge, ipcRenderer } = require('electron');

const KEY = 'sillon.mediaSession';

// The page registers its own Media Session handlers (play, pause, nexttrack...) in the *main* world.
// Our preload lives in an isolated world, so we hook setActionHandler over there to be able to call them.
contextBridge.executeInMainWorld({
  func: (key) => {
    const ms = navigator.mediaSession;
    const sym = Symbol.for(key);
    if (!ms || window[sym]) return;
    const handlers = (window[sym] = {});
    const original = ms.setActionHandler.bind(ms);
    ms.setActionHandler = (action, cb) => {
      if (cb) handlers[action] = cb; else delete handlers[action];
      return original(action, cb);
    };
  },
  args: [KEY]
});

// Calls the page's own Media Session handler. Returns false if it has none.
function callHandler(action) {
  try {
    return contextBridge.executeInMainWorld({
      func: (key, name) => {
        const handler = window[Symbol.for(key)]?.[name];
        if (!handler) return false;
        handler({ action: name });
        return true;
      },
      args: [KEY, action]
    });
  } catch { return false; }
}

const audio = () => document.querySelector('audio');

// Last resort if the page did not register a handler: click its buttons.
function clickFirst(selectors) {
  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el) { el.click(); return; }
  }
}
const NEXT = ['[aria-label*="next" i]', '[aria-label*="suivant" i]', '[class*="player__action-next"]'];
const PREV = ['[aria-label*="previous" i]', '[aria-label*="précédent" i]', '[class*="player__action-previous"]'];

function runAction(name) {
  const a = audio();
  switch (name) {
    case 'playpause': return runAction(a && !a.paused ? 'pause' : 'play');
    case 'play': if (!callHandler('play') && a) a.play().catch(() => {}); return;
    case 'pause': if (!callHandler('pause') && a) a.pause(); return;
    case 'next': if (!callHandler('nexttrack')) clickFirst(NEXT); return;
    case 'previous': if (!callHandler('previoustrack')) clickFirst(PREV); return;
  }
}

function readMeta() {
  const m = navigator.mediaSession && navigator.mediaSession.metadata;
  if (!m) return { title: '', artist: [], album: '', artUrl: '' };
  const art = m.artwork && m.artwork.length ? m.artwork[m.artwork.length - 1].src : '';
  return { title: m.title || '', artist: m.artist ? [m.artist] : [], album: m.album || '', artUrl: art };
}

// --- page -> main: only send when something changed (not 4x per second) ---
let lastState = '';

function pushState() {
  const a = audio();
  const snap = {
    playing: !!a && !a.paused && !a.ended,
    duration: a && isFinite(a.duration) ? a.duration : 0,
    volume: a ? a.volume : 1,
    ...readMeta()
  };
  const key = JSON.stringify(snap);
  if (key === lastState) return;
  lastState = key;
  ipcRenderer.send('player-state', snap);
}

function pushPosition() {
  const a = audio();
  if (a) ipcRenderer.send('player-position', a.currentTime || 0);
}

const tick = () => { pushState(); pushPosition(); };

// Media events do not bubble: listen in the capture phase so we catch any <audio> element.
for (const ev of ['play', 'pause', 'ended', 'durationchange', 'loadedmetadata', 'volumechange']) {
  document.addEventListener(ev, tick, true);
}
document.addEventListener('seeked', () => {
  const a = audio();
  if (a) ipcRenderer.send('player-seeked', a.currentTime || 0);
}, true);
// Metadata changes do not fire any event, so check once a second.
setInterval(tick, 1000);

// --- main -> page ---
ipcRenderer.on('action', (_e, name) => runAction(name));

ipcRenderer.on('seek', (_e, offsetSec) => {
  const a = audio();
  if (!a) return;
  const max = isFinite(a.duration) ? a.duration : Infinity;
  a.currentTime = Math.min(max, Math.max(0, a.currentTime + offsetSec));
});

ipcRenderer.on('position', (_e, sec) => {
  const a = audio();
  if (a && isFinite(sec)) a.currentTime = Math.max(0, sec);
});

ipcRenderer.on('volume', (_e, v) => {
  const a = audio();
  if (a && isFinite(v)) a.volume = Math.min(1, Math.max(0, v));
});
