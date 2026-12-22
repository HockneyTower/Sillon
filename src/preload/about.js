const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('aboutApi', {
  onInfo: (cb) => ipcRenderer.on('about:info', (_e, info) => cb(info)),
  openLicenses: () => ipcRenderer.send('about:licenses')
});
