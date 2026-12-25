/** Reading and writing Fluent Notes data files safely. No Electron imports, so it runs in plain Node tests. */
const fs = require('fs');
const path = require('path');

const DAY_MS = 24 * 60 * 60 * 1000;
const TRASH_DAYS = 30;
const DAILY_BACKUPS_TO_KEEP = 14;

/** Writes to a temporary file first, so a crash mid-save can never leave a half-written file. */
function writeAtomic(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  const fd = fs.openSync(tmp, 'w');
  try {
    fs.writeSync(fd, text, null, 'utf8');
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  for (let attempt = 0; ; attempt++) {
    try {
      fs.renameSync(tmp, file);
      return;
    } catch (err) {
      // Antivirus and sync tools can hold the file for a moment on Windows
      if (attempt >= 5 || !['EPERM', 'EACCES', 'EBUSY'].includes(err.code)) throw err;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
    }
  }
}

/** Returns { status: 'ok' | 'missing' | 'damaged', text } for a file that should hold a JSON array. */
function readArray(file) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').trim();
  } catch (err) {
    return { status: err.code === 'ENOENT' ? 'missing' : 'damaged' };
  }
  try {
    return Array.isArray(JSON.parse(text)) ? { status: 'ok', text } : { status: 'damaged' };
  } catch {
    return { status: 'damaged' };
  }
}

function dailyBackups(dir) {
  const folder = path.join(dir, 'backups');
  try {
    return fs.readdirSync(folder)
      .filter(name => /^notes-\d{4}-\d{2}-\d{2}\.json$/.test(name))
      .sort()
      .reverse()
      .map(name => path.join(folder, name));
  } catch {
    return [];
  }
}

/** Keeps one copy per day of the notes as they were before that day's first change. */
function keepDailyBackup(dir, now = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  const name = `notes-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
  const file = path.join(dir, 'backups', name);
  if (fs.existsSync(file)) return;
  const current = readArray(path.join(dir, 'notes.json'));
  if (current.status !== 'ok' || current.text === '[]') return;
  writeAtomic(file, current.text);
  dailyBackups(dir).slice(DAILY_BACKUPS_TO_KEEP).forEach(old => fs.unlinkSync(old));
}

function saveNotes(dir, text) {
  const parsed = JSON.parse(text);
  if (!Array.isArray(parsed)) throw new Error('Invalid notes array');
  try {
    keepDailyBackup(dir);
  } catch (err) {
    console.warn('Daily backup skipped:', err.message);
  }
  writeAtomic(path.join(dir, 'notes.json'), text);
  if (parsed.length > 0) writeAtomic(path.join(dir, 'notes_backup.json'), text);
}

/**
 * Loads notes. An empty list is a valid answer: it means the user deleted everything.
 * Backups are only used when notes.json is missing or damaged.
 */
function loadNotes(dir, exampleFile) {
  const file = path.join(dir, 'notes.json');
  const main = readArray(file);
  if (main.status === 'ok') return main.text;

  if (main.status === 'damaged') {
    try {
      fs.copyFileSync(file, path.join(dir, `notes.corrupt-${Date.now()}.json`));
    } catch (err) {
      console.warn('Could not keep a copy of the damaged file:', err.message);
    }
  }
  for (const candidate of [path.join(dir, 'notes_backup.json'), ...dailyBackups(dir)]) {
    const backup = readArray(candidate);
    if (backup.status !== 'ok') continue;
    try {
      writeAtomic(file, backup.text);
    } catch (err) {
      console.warn('Could not restore notes.json:', err.message);
    }
    return backup.text;
  }
  const example = main.status === 'missing' && exampleFile ? readArray(exampleFile) : null;
  return example && example.status === 'ok' ? example.text : null;
}

function loadTrash(dir, now = Date.now()) {
  const result = readArray(path.join(dir, 'trash.json'));
  if (result.status !== 'ok') return [];
  return JSON.parse(result.text).filter(item =>
    item && item.note && item.note.id && now - item.deletedAt < TRASH_DAYS * DAY_MS);
}

function saveTrash(dir, text) {
  if (!Array.isArray(JSON.parse(text))) throw new Error('Invalid trash array');
  writeAtomic(path.join(dir, 'trash.json'), text);
}

module.exports = { writeAtomic, readArray, saveNotes, loadNotes, loadTrash, saveTrash, keepDailyBackup, dailyBackups };
