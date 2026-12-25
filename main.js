const { app, BrowserWindow, clipboard, ipcMain, screen, shell, Tray, Menu, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');
const storage = require('./storage');
const activeApp = require('./active-app');

// Automated tests run hidden, against a throwaway folder, without touching real notes
const TEST_DIR = process.env.FLUENT_NOTES_TEST_DIR;
if (TEST_DIR) app.setPath('userData', path.join(TEST_DIR, 'profile'));

const HOTKEYS = [
  { key: 'J', run: () => startCapture() },
  { key: 'K', run: () => send('trigger-clip', false, clipboard.readText()) },
  { key: 'N', run: () => send('trigger-new-note', true) },
  { key: 'F', run: () => send('trigger-search', true) },
  { key: 'H', run: () => send('trigger-toggle-collapse') }
];

let mainWindow = null;
let tray = null;
let displayId = null;
let unavailableHotkeys = [];
let beforeCapture = null;
let stopWatching = null;

// --- Storage location: Development, Portable EXE and Installed package ---
function getDataDir() {
  if (TEST_DIR) return TEST_DIR;
  if (process.env.PORTABLE_EXECUTABLE_DIR) return process.env.PORTABLE_EXECUTABLE_DIR;
  return app.isPackaged ? app.getPath('userData') : __dirname;
}

function readState() {
  try {
    return fs.readFileSync(path.join(getDataDir(), 'app_state.json'), 'utf8');
  } catch {
    return null;
  }
}

// --- Window ---
function getTargetDisplay() {
  return screen.getAllDisplays().find(d => d.id === displayId) || screen.getPrimaryDisplay();
}

/** Covers the chosen monitor's work area, so the taskbar stays free wherever it is docked. */
function fitWindowToDisplay() {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.setBounds(getTargetDisplay().workArea);
}

function send(channel, focus, ...args) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (focus) {
    mainWindow.show();
    mainWindow.focus();
  }
  mainWindow.webContents.send(channel, ...args);
}

/** Opens the quick capture box, remembering how things were so finishCapture can put them back. */
function startCapture() {
  if (!mainWindow) return;
  if (!beforeCapture || !mainWindow.isFocused()) {
    beforeCapture = { visible: mainWindow.isVisible(), focused: mainWindow.isFocused() };
  }
  send('trigger-quick-capture', true);
}

function finishCapture() {
  const before = beforeCapture;
  beforeCapture = null;
  if (!before || !mainWindow || !mainWindow.isFocused() || (before.visible && before.focused)) return;
  // Hiding a window makes Windows return the keyboard to the app that had it before
  mainWindow.hide();
  if (before.visible) mainWindow.showInactive();
}

function openInBrowser(url) {
  if (/^https?:\/\//i.test(url)) shell.openExternal(url);
}

function createWindow() {
  try {
    displayId = JSON.parse(readState()).displayId || null;
  } catch {
    displayId = null;
  }

  mainWindow = new BrowserWindow({
    title: 'Sticky Notes',
    ...getTargetDisplay().workArea,
    show: !TEST_DIR,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    hasShadow: false,
    skipTaskbar: true, // runs in system tray like a real widget
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: false // reminders must stay on time while hidden
    }
  });

  // Keep floating on top of standard desktop windows
  mainWindow.setAlwaysOnTop(true, 'screen-saver');
  mainWindow.setVisibleOnAllWorkspaces(true);

  // Transparent regions are click-through by default
  mainWindow.setIgnoreMouseEvents(true, { forward: true });

  // Web links belong in the user's browser, never inside the widget
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openInBrowser(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    event.preventDefault();
    openInBrowser(url);
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// --- Start with Windows ---
const legacyShortcut = () => path.join(app.getPath('appData'),
  'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', 'StickyNotesWidget.lnk');

function loginItem() {
  return {
    path: process.env.PORTABLE_EXECUTABLE_FILE || process.execPath,
    args: app.isPackaged ? [] : [`"${__dirname}"`]
  };
}

function isAutoStartOn() {
  // The .bat helper creates a Startup shortcut, so count that too
  return app.getLoginItemSettings(loginItem()).openAtLogin || fs.existsSync(legacyShortcut());
}

function setAutoStart(enabled) {
  app.setLoginItemSettings({ ...loginItem(), openAtLogin: enabled });
  if (!enabled) fs.rmSync(legacyShortcut(), { force: true });
}

// --- IPC ---
function attempt(label, action) {
  try {
    action();
    return { success: true };
  } catch (err) {
    console.error(`${label} failed:`, err);
    return { success: false, error: err.message };
  }
}

function registerIpc() {
  ipcMain.on('set-ignore-mouse-events', (event, ignore, options) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win && !win.isDestroyed()) win.setIgnoreMouseEvents(ignore, options || { forward: true });
  });
  ipcMain.on('finish-capture', finishCapture);
  ipcMain.on('app-quit', () => app.quit());
  ipcMain.on('set-always-on-top', (event, flag) => {
    if (mainWindow) mainWindow.setAlwaysOnTop(Boolean(flag), flag ? 'screen-saver' : 'normal');
  });
  ipcMain.on('show-window', () => {
    if (!mainWindow || TEST_DIR) return;
    mainWindow.showInactive();
    mainWindow.moveTop();
  });

  const saveNotes = json => attempt('Saving notes', () => storage.saveNotes(getDataDir(), json));
  ipcMain.handle('save-notes-to-disk', (event, json) => saveNotes(json));
  ipcMain.on('save-notes-before-exit', (event, json) => {
    event.returnValue = saveNotes(json);
  });
  ipcMain.handle('get-notes-from-disk', () =>
    storage.loadNotes(getDataDir(), path.join(__dirname, 'notes.example.json')));
  ipcMain.handle('get-trash-from-disk', () => storage.loadTrash(getDataDir()));
  ipcMain.handle('save-trash-to-disk', (event, json) =>
    attempt('Saving deleted notes', () => storage.saveTrash(getDataDir(), json)));
  ipcMain.handle('get-state-from-disk', () => readState());
  ipcMain.handle('save-state-to-disk', (event, json) =>
    attempt('Saving state', () => storage.writeAtomic(path.join(getDataDir(), 'app_state.json'), json)));

  ipcMain.handle('get-system-info', () => {
    const primary = screen.getPrimaryDisplay().id;
    const current = getTargetDisplay().id;
    return {
      autoStart: isAutoStartOn(),
      unavailableHotkeys,
      displays: screen.getAllDisplays().map((d, i) => ({
        id: d.id,
        label: `Screen ${i + 1} (${d.size.width} × ${d.size.height})${d.id === primary ? ' · main' : ''}`,
        current: d.id === current
      }))
    };
  });
  ipcMain.handle('set-auto-start', (event, flag) => {
    const result = attempt('Changing start with Windows', () => setAutoStart(Boolean(flag)));
    return { ...result, autoStart: isAutoStartOn() };
  });
  ipcMain.handle('set-display', (event, id) => {
    displayId = id;
    fitWindowToDisplay();
  });
  ipcMain.handle('list-open-apps', () => activeApp.listOpenApps());
  ipcMain.on('watch-active-app', (event, flag) => {
    if (stopWatching) stopWatching();
    stopWatching = null;
    // Only runs while at least one note is attached to an app
    if (flag && !TEST_DIR) stopWatching = activeApp.watchActiveApp(exe => send('active-app-changed', false, exe));
  });
  ipcMain.handle('open-data-folder', () => shell.openPath(getDataDir()));
}

// --- Tray ---
function setupTray() {
  try {
    tray = new Tray(path.join(__dirname, 'sticky_notes_cute.ico'));
    tray.setToolTip('Sticky Notes');
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: 'Sticky Notes (Fluent Widget)', enabled: false },
      { type: 'separator' },
      { label: '⚡ Quick Capture (Ctrl+Alt+J)', click: startCapture },
      { label: '📋 Save Copied Text (Ctrl+Alt+K)', click: () => send('trigger-clip', false, clipboard.readText()) },
      { label: '➕ New Note (Ctrl+Alt+N)', click: () => send('trigger-new-note', true) },
      { label: '🔍 Search Notes (Ctrl+Alt+F)', click: () => send('trigger-search', true) },
      { type: 'separator' },
      {
        label: '👁️ Show / Hide Widget',
        click: () => {
          if (mainWindow) mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
        }
      },
      { label: '📂 Collapse / Expand Dock (Ctrl+Alt+H)', click: () => send('trigger-toggle-collapse') },
      { label: '⇄ Switch Edge (Left / Right)', click: () => send('trigger-toggle-dock-side') },
      { label: '🔇 Toggle Mute / Sound', click: () => send('trigger-toggle-sound') },
      { label: '🔄 Reload Widget', click: () => mainWindow && mainWindow.reload() },
      { type: 'separator' },
      { label: '⚙️ Settings', click: () => send('trigger-settings', true) },
      { label: '❌ Exit Widget', click: () => app.quit() }
    ]));
    tray.on('click', () => {
      if (!mainWindow) return;
      if (mainWindow.isVisible()) send('trigger-new-note', true);
      else mainWindow.show();
    });
  } catch (err) {
    console.warn('Tray setup note:', err.message);
  }
}

// --- App lifecycle ---
// Two copies running at once would overwrite each other's notes
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) mainWindow.show();
  });

  app.whenReady().then(() => {
    registerIpc();
    createWindow();
    for (const event of ['display-added', 'display-removed', 'display-metrics-changed']) {
      screen.on(event, fitWindowToDisplay);
    }
    if (TEST_DIR) return;
    setupTray();
    unavailableHotkeys = HOTKEYS
      .filter(h => !globalShortcut.register(`CommandOrControl+Alt+${h.key}`, h.run))
      .map(h => `Ctrl+Alt+${h.key}`);
  });

  app.on('will-quit', () => globalShortcut.unregisterAll());
  app.on('window-all-closed', () => app.quit());
}
