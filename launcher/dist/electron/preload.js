import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('sharesphere', {
    diagnostics: () => ipcRenderer.invoke('sharesphere:diagnostics')
});
