const { Tray, Menu } = require('electron');
const i18n = require('./i18n');

// c = callbacks/getters provided by main.js
function buildMenu(c) {
  const { t, fmt, codes, LABELS } = i18n;
  const lang = c.lang();

  return Menu.buildFromTemplate([
    { label: t.show, click: c.show },
    { label: t.playpause, click: () => c.action('playpause') },
    { label: t.next, click: () => c.action('next') },
    { label: t.previous, click: () => c.action('previous') },
    { type: 'separator' },
    { label: t.sleepMenu, click: c.openSleep },
    ...(c.sleepActive() ? [{ label: t.sleepCancelMenu, click: c.cancelSleep }] : []),
    {
      label: t.langMenu,
      submenu: [
        { label: t.sysLang, type: 'radio', checked: lang === 'system', click: () => c.setLang('system') },
        ...codes.map((code) => ({
          label: LABELS[code], type: 'radio', checked: lang === code, click: () => c.setLang(code)
        }))
      ]
    },
    { type: 'separator' },
    { label: t.toggleCloseToTray, type: 'checkbox', checked: c.closeToTray(), click: (i) => c.setCloseToTray(i.checked) },
    { label: t.toggleNotifs, type: 'checkbox', checked: c.notifs(), click: (i) => c.setNotifs(i.checked) },
    { label: t.toggleAwake, type: 'checkbox', checked: c.keepAwake(), click: (i) => c.setKeepAwake(i.checked) },
    { label: t.toggleAutostart, type: 'checkbox', checked: c.autostart(), click: (i) => c.setAutostart(i.checked) },
    { type: 'separator' },
    { label: t.check, click: c.checkUpdates },
    { label: t.about, click: c.openAbout },
    { label: t.quit, click: c.quit }
  ]);
}

function createTray(icon, c) {
  const tray = new Tray(icon);
  tray.setToolTip(c.appName);
  tray.on('click', c.show);

  const rebuild = () => tray.setContextMenu(buildMenu(c));
  rebuild();

  return { rebuild, setToolTip: (s) => tray.setToolTip(s) };
}

module.exports = { createTray };
