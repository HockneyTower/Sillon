const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('sleepApi', {
  onState: (cb) => ipcRenderer.on('sleep:state', (_e, state) => cb(state)),
  start: (minutes) => ipcRenderer.send('sleep:start', minutes),
  cancel: () => ipcRenderer.send('sleep:cancel')
});
