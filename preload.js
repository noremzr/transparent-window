const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getBounds: () => ipcRenderer.invoke('get-bounds'),
  setBounds: (bounds) => ipcRenderer.invoke('set-bounds', bounds),
  setAlwaysOnTop: (flag) => ipcRenderer.invoke('set-always-on-top', flag),
  closeWindow: () => ipcRenderer.invoke('hide-window'),
  hideWindow: () => ipcRenderer.invoke('hide-window'),
  setOpacity: (val) => ipcRenderer.invoke('set-opacity', val),
  toggleDevtools: () => ipcRenderer.invoke('toggle-devtools'),
  onToggleTitlebar: (callback) => {
    ipcRenderer.on('toggle-titlebar', () => callback());
  },
  onToggleMode: (callback) => {
    ipcRenderer.on('toggle-mode', () => callback());
  },
  onOpacityChanged: (callback) => {
    ipcRenderer.on('opacity-changed', (_e, val) => callback(val));
  },
  titlebarStateChanged: (state) => ipcRenderer.invoke('titlebar-state-changed', state),
  setClickThrough: (flag) => ipcRenderer.invoke('set-click-through', flag),
  setContentProtection: (flag) => ipcRenderer.invoke('set-content-protection', flag),
  onToggleProtection: (callback) => {
    ipcRenderer.on('toggle-protection', () => callback());
  },
  getSavedState: () => ipcRenderer.invoke('get-saved-state'),
  saveUrl: (url) => ipcRenderer.invoke('save-url', url),
});
