const { contextBridge, ipcRenderer } = require('electron');

const on = channel => callback => {
  ipcRenderer.on(channel, (event, ...args) => callback(...args));
};

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,

  // Window
  setIgnoreMouseEvents: (ignore, options) => ipcRenderer.send('set-ignore-mouse-events', ignore, options),
  setAlwaysOnTop: flag => ipcRenderer.send('set-always-on-top', flag),
  showWindow: () => ipcRenderer.send('show-window'),
  finishCapture: () => ipcRenderer.send('finish-capture'),
  quitApp: () => ipcRenderer.send('app-quit'),

  // Notes, trash and session state
  getNotesFromDisk: () => ipcRenderer.invoke('get-notes-from-disk'),
  saveNotesToDisk: json => ipcRenderer.invoke('save-notes-to-disk', json),
  saveNotesBeforeExit: json => ipcRenderer.sendSync('save-notes-before-exit', json),
  getTrashFromDisk: () => ipcRenderer.invoke('get-trash-from-disk'),
  saveTrashToDisk: json => ipcRenderer.invoke('save-trash-to-disk', json),
  getStateFromDisk: () => ipcRenderer.invoke('get-state-from-disk'),
  saveStateToDisk: json => ipcRenderer.invoke('save-state-to-disk', json),

  // Settings
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  setAutoStart: flag => ipcRenderer.invoke('set-auto-start', flag),
  setDisplay: id => ipcRenderer.invoke('set-display', id),
  listOpenApps: () => ipcRenderer.invoke('list-open-apps'),
  watchActiveApp: flag => ipcRenderer.send('watch-active-app', flag),
  openDataFolder: () => ipcRenderer.invoke('open-data-folder'),

  // Tray menu and global hotkeys
  onNewNoteTrigger: on('trigger-new-note'),
  onActiveAppChanged: on('active-app-changed'),
  onQuickCaptureTrigger: on('trigger-quick-capture'),
  onClipTrigger: on('trigger-clip'),
  onSearchTrigger: on('trigger-search'),
  onSettingsTrigger: on('trigger-settings'),
  onToggleSoundTrigger: on('trigger-toggle-sound'),
  onToggleCollapse: on('trigger-toggle-collapse'),
  onToggleDockSide: on('trigger-toggle-dock-side')
});
