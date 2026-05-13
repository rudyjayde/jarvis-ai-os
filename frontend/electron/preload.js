const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  minimize: () => ipcRenderer.invoke('minimize-window'),
  maximize: () => ipcRenderer.invoke('maximize-window'),
  close: () => ipcRenderer.invoke('close-window'),
  setAlwaysOnTop: (value) => ipcRenderer.invoke('set-always-on-top', value),
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  onNavigate: (callback) => ipcRenderer.on('navigate', (_, path) => callback(path)),
  platform: process.platform,
  isElectron: true,
})
