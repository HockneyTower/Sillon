// MPRIS player (org.mpris.MediaPlayer2.<name>) so KDE/GNOME media widgets and media keys work.
const Player = require('@jellybrick/mpris-service');

const noop = { update() {}, setPosition() {}, seeked() {} };

// handlers: { identity, onAction(name), onSeek(sec), onSetPosition(sec), onVolume(v), onRaise(), onQuit() }
function createMpris(h) {
  let player;
  try {
    player = new Player({
      name: h.identity.toLowerCase().replace(/[^a-z0-9_]/g, ''),
      identity: h.identity,
      supportedInterfaces: ['player'],
      supportedMimeTypes: ['audio/flac', 'audio/mpeg']
    });
  } catch (err) {
    console.error('[mpris] unavailable:', err.message);
    return noop;
  }
  player.on('error', (err) => console.error('[mpris]', err.message));

  player.canControl = player.canPlay = player.canPause = true;
  player.canSeek = player.canGoNext = player.canGoPrevious = true;

  let position = 0;   // seconds, pushed by the page
  let trackKey = '';
  let trackNum = 0;
  player.getPosition = () => Math.round(position * 1e6);

  for (const name of ['play', 'pause', 'playpause', 'next', 'previous']) {
    player.on(name, () => h.onAction(name));
  }
  player.on('stop', () => h.onAction('pause'));
  player.on('seek', (offsetUs) => h.onSeek(Number(offsetUs) / 1e6));
  player.on('position', (e) => h.onSetPosition(Number(e.position) / 1e6));
  player.on('volume', (v) => h.onVolume(v));
  player.on('raise', () => h.onRaise());
  player.on('quit', () => h.onQuit());

  return {
    // Called only when something actually changed (see preload.js)
    update(s) {
      try {
        player.playbackStatus = s.playing ? 'Playing' : 'Paused';

        const key = `${s.title}|${(s.artist || []).join(',')}|${s.album}`;
        if (key !== trackKey) { trackKey = key; trackNum++; }

        const md = {
          'mpris:trackid': player.objectPath(`track/${trackNum}`),
          'mpris:length': Math.round((s.duration || 0) * 1e6),
          'xesam:title': s.title || h.identity,
          'xesam:artist': s.artist && s.artist.length ? s.artist : [h.identity],
          'xesam:album': s.album || ''
        };
        if (s.artUrl) md['mpris:artUrl'] = s.artUrl;
        player.metadata = md;

        if (typeof s.volume === 'number') player.volume = Math.min(1, Math.max(0, s.volume));
      } catch (err) {
        console.error('[mpris] update failed:', err.message);
      }
    },
    setPosition(sec) { position = sec; },
    seeked(sec) {
      position = sec;
      try { player.seeked(Math.round(sec * 1e6)); } catch (err) { console.error('[mpris]', err.message); }
    }
  };
}

module.exports = { createMpris };
