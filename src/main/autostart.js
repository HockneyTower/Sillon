// "Launch at login" = a .desktop file in ~/.config/autostart, started with --hidden.
const { app } = require('electron');
const fs = require('fs');
const path = require('path');

const file = () => path.join(app.getPath('appData'), 'autostart', `${app.name.toLowerCase()}.desktop`);

const isEnabled = () => fs.existsSync(file());

function write() {
  const exec = process.env.APPIMAGE
    ? `"${process.env.APPIMAGE}"`
    : `"${process.execPath}" "${app.getAppPath()}"`;
  try {
    fs.mkdirSync(path.dirname(file()), { recursive: true });
    fs.writeFileSync(file(), [
      '[Desktop Entry]',
      'Type=Application',
      `Name=${app.name}`,
      `Exec=${exec} --hidden`,
      ''
    ].join('\n'));
  } catch (err) { console.error('[autostart]', err.message); }
}

function set(enabled) {
  if (enabled) write();
  else { try { fs.rmSync(file(), { force: true }); } catch (err) { console.error('[autostart]', err.message); } }
}

// The AppImage may have moved (Gear Lever...): keep the entry pointing at the current path.
function refresh() {
  if (isEnabled()) write();
}

module.exports = { isEnabled, set, refresh };
