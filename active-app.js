/**
 * Tells which Windows app is in front, by program name only. Window titles and contents are never read
 * out, stored or sent anywhere, and nothing runs until a note has been attached to an app.
 */
const path = require('path');

const NAMES = {
  'acrobat.exe': 'Adobe Acrobat', 'brave.exe': 'Brave', 'chrome.exe': 'Google Chrome', 'cmd.exe': 'Command Prompt',
  'code.exe': 'Visual Studio Code', 'devenv.exe': 'Visual Studio', 'excel.exe': 'Excel', 'explorer.exe': 'File Explorer',
  'firefox.exe': 'Firefox', 'ms-teams.exe': 'Teams', 'msedge.exe': 'Microsoft Edge', 'notepad.exe': 'Notepad',
  'olk.exe': 'Outlook', 'onenote.exe': 'OneNote', 'outlook.exe': 'Outlook (classic)', 'powerpnt.exe': 'PowerPoint',
  'windowsterminal.exe': 'Windows Terminal', 'winword.exe': 'Word'
};

function friendlyName(exe) {
  const base = exe.replace(/\.exe$/i, '');
  return NAMES[exe.toLowerCase()] || base.charAt(0).toUpperCase() + base.slice(1);
}

// The taskbar, Start and Alt+Tab come to the front for a moment while switching; they are not "an app"
const PASSING = new Set(['Shell_TrayWnd', 'Shell_SecondaryTrayWnd', 'XamlExplorerHostIslandWindow',
  'MultitaskingViewFrame', 'ForegroundStaging', 'TaskListThumbnailWnd', 'NotifyIconOverflowWindow',
  'TopLevelWindowForOverflowXamlIsland']);
const PASSING_APPS = new Set(['searchhost.exe', 'startmenuexperiencehost.exe', 'shellexperiencehost.exe', 'lockapp.exe']);
const DESKTOP = new Set(['Progman', 'WorkerW']);

const GW_HWNDNEXT = 2;
const DWMWA_CLOAKED = 14;
const PROCESS_QUERY_LIMITED_INFORMATION = 0x1000;

let api;
function windows() {
  if (api !== undefined) return api;
  api = null;
  if (process.platform !== 'win32') return api;
  try {
    const koffi = require('koffi');
    const user32 = koffi.load('user32.dll');
    const kernel32 = koffi.load('kernel32.dll');
    const dwmapi = koffi.load('dwmapi.dll');
    api = {
      GetForegroundWindow: user32.func('void* __stdcall GetForegroundWindow()'),
      GetTopWindow: user32.func('void* __stdcall GetTopWindow(void* parent)'),
      GetWindow: user32.func('void* __stdcall GetWindow(void* window, uint32_t command)'),
      IsWindowVisible: user32.func('int __stdcall IsWindowVisible(void* window)'),
      GetWindowTextLengthW: user32.func('int __stdcall GetWindowTextLengthW(void* window)'),
      GetClassNameW: user32.func('int __stdcall GetClassNameW(void* window, void* text, int size)'),
      FindWindowExW: user32.func('void* __stdcall FindWindowExW(void* parent, void* after, str16 className, str16 title)'),
      GetWindowThreadProcessId: user32.func('uint32_t __stdcall GetWindowThreadProcessId(void* window, void* pid)'),
      OpenProcess: kernel32.func('void* __stdcall OpenProcess(uint32_t access, int inherit, uint32_t pid)'),
      CloseHandle: kernel32.func('int __stdcall CloseHandle(void* handle)'),
      QueryFullProcessImageNameW: kernel32.func('int __stdcall QueryFullProcessImageNameW(void* process, uint32_t flags, void* text, void* size)'),
      DwmGetWindowAttribute: dwmapi.func('int32_t __stdcall DwmGetWindowAttribute(void* window, uint32_t attribute, void* value, uint32_t size)')
    };
  } catch (err) {
    console.warn('App detection is not available:', err.message);
  }
  return api;
}

function classOf(window) {
  const text = Buffer.alloc(512);
  return text.toString('utf16le', 0, api.GetClassNameW(window, text, 256) * 2);
}

function pidOf(window) {
  const pid = Buffer.alloc(4);
  api.GetWindowThreadProcessId(window, pid);
  return pid.readUInt32LE(0);
}

function exeOf(window) {
  let pid = pidOf(window);
  // Store apps share one host program; the real app owns a window inside it
  if (classOf(window) === 'ApplicationFrameWindow') {
    const inner = api.FindWindowExW(window, null, 'Windows.UI.Core.CoreWindow', null);
    if (inner) pid = pidOf(inner);
  }
  const handle = api.OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
  if (!handle) return null;
  try {
    const text = Buffer.alloc(2048);
    const size = Buffer.alloc(4);
    size.writeUInt32LE(1024, 0);
    if (!api.QueryFullProcessImageNameW(handle, 0, text, size)) return null;
    return path.win32.basename(text.toString('utf16le', 0, size.readUInt32LE(0) * 2)).toLowerCase();
  } finally {
    api.CloseHandle(handle);
  }
}

/**
 * The program in front, such as "excel.exe". Null means none (the desktop, or one Windows won't name).
 * Undefined means "no change": Fluent Notes itself or a passing window such as the taskbar is in front.
 */
function getActiveApp() {
  if (!windows()) return undefined;
  const window = api.GetForegroundWindow();
  if (!window || pidOf(window) === process.pid) return undefined;
  const name = classOf(window);
  if (PASSING.has(name)) return undefined;
  if (DESKTOP.has(name)) return null;
  const exe = exeOf(window);
  return PASSING_APPS.has(exe) ? undefined : exe;
}

/** Apps with an open window, most recently used first: [{ exe, name }]. */
function listOpenApps() {
  if (!windows()) return [];
  const found = new Map();
  const cloaked = Buffer.alloc(4);
  let window = api.GetTopWindow(null);
  for (let i = 0; window && i < 5000; i++, window = api.GetWindow(window, GW_HWNDNEXT)) {
    if (!api.IsWindowVisible(window) || !api.GetWindowTextLengthW(window)) continue;
    cloaked.writeUInt32LE(0, 0);
    api.DwmGetWindowAttribute(window, DWMWA_CLOAKED, cloaked, 4);
    if (cloaked.readUInt32LE(0) || pidOf(window) === process.pid) continue;
    const name = classOf(window);
    if (PASSING.has(name) || DESKTOP.has(name)) continue;
    const exe = exeOf(window);
    if (exe && !PASSING_APPS.has(exe) && !found.has(exe)) found.set(exe, { exe, name: friendlyName(exe) });
  }
  return [...found.values()];
}

/** Calls onChange(exe) now and whenever the app in front changes. Returns a function that stops it. */
function watchActiveApp(onChange, every = 400) {
  if (!windows()) return () => {};
  let last;
  const check = () => {
    const current = getActiveApp();
    if (current === undefined || current === last) return;
    last = current;
    onChange(current);
  };
  check();
  const timer = setInterval(check, every);
  return () => clearInterval(timer);
}

module.exports = { friendlyName, getActiveApp, listOpenApps, watchActiveApp };
