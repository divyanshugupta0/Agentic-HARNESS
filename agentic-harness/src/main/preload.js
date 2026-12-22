// Preload script - secure IPC bridge
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  apiBaseUrl: ipcRenderer.sendSync('app:get-api-base-url'),
  getAppVersion: () => ipcRenderer.invoke('app:get-version'),
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url),
  downloadUpdate: (release) => ipcRenderer.invoke('app:download-update', release),
  openDownloadedUpdate: (filePath) => ipcRenderer.invoke('app:open-downloaded-update', filePath),
  // Expose only whitelisted IPC channels here
  sendMessage: (channel, data) => ipcRenderer.invoke(channel, data),
  onMessage: (channel, callback) => {
    const listener = (event, ...args) => callback(...args);
    ipcRenderer.on(channel, listener);
    return () => ipcRenderer.removeListener(channel, listener);
  },
  openSocialLogin: (provider) => ipcRenderer.invoke('auth:open-social-login', provider),
  fetchProviderModels: (provider) => ipcRenderer.invoke('providers:fetch-models', provider),
  authenticate: (credentials) => ipcRenderer.invoke('auth:credential', credentials),
  getAuthUser: () => ipcRenderer.invoke('auth:session-user'),
  logout: () => ipcRenderer.invoke('auth:logout')
});
