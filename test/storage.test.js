const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const S = require('../storage.js');

const NOTES = JSON.stringify([{ id: 'a', content: 'héllo 📝' }]);
function tempDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fluent-notes-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('saves and loads', t => {
  const dir = tempDir(t);
  S.saveNotes(dir, NOTES);
  assert.strictEqual(S.loadNotes(dir), NOTES);
  assert.ok(!fs.existsSync(path.join(dir, 'notes.json.tmp')));
});

test('a damaged file is recovered from the backup and kept for inspection', t => {
  const dir = tempDir(t);
  S.saveNotes(dir, NOTES);
  fs.writeFileSync(path.join(dir, 'notes.json'), '[{"id":"tru');
  assert.strictEqual(S.loadNotes(dir), NOTES);
  assert.strictEqual(fs.readFileSync(path.join(dir, 'notes.json'), 'utf8'), NOTES);
  assert.ok(fs.readdirSync(dir).some(f => f.startsWith('notes.corrupt-')));
});

test('falls back to a daily backup when both files are damaged', t => {
  const dir = tempDir(t);
  S.saveNotes(dir, NOTES);
  S.keepDailyBackup(dir);
  fs.writeFileSync(path.join(dir, 'notes.json'), '');
  fs.writeFileSync(path.join(dir, 'notes_backup.json'), 'x');
  assert.strictEqual(S.loadNotes(dir), NOTES);
});

test('deleting every note stays deleted', t => {
  const dir = tempDir(t);
  S.saveNotes(dir, NOTES);
  S.saveNotes(dir, '[]');
  assert.strictEqual(S.loadNotes(dir), '[]');
});

test('sample notes only appear on first run', t => {
  const dir = tempDir(t);
  const example = path.join(__dirname, '..', 'notes.example.json');
  assert.ok(JSON.parse(S.loadNotes(dir, example)).length > 0);
  fs.writeFileSync(path.join(dir, 'notes.json'), 'broken');
  assert.strictEqual(S.loadNotes(dir, example), null);
});

test('refuses to save something that is not a list of notes', t => {
  const dir = tempDir(t);
  S.saveNotes(dir, NOTES);
  assert.throws(() => S.saveNotes(dir, '{}'));
  assert.throws(() => S.saveNotes(dir, 'oops'));
  assert.strictEqual(S.loadNotes(dir), NOTES);
});

test('keeps only the newest daily backups', t => {
  const dir = tempDir(t);
  S.saveNotes(dir, NOTES);
  for (let d = 1; d <= 20; d++) S.keepDailyBackup(dir, new Date(2026, 0, d));
  const names = S.dailyBackups(dir).map(f => path.basename(f));
  assert.strictEqual(names.length, 14);
  assert.strictEqual(names[0], 'notes-2026-01-20.json');
});

test('trash drops items older than 30 days', t => {
  const dir = tempDir(t);
  const now = Date.now();
  const item = (id, days) => ({ note: { id }, deletedAt: now - days * 86400000 });
  S.saveTrash(dir, JSON.stringify([item('new', 1), item('old', 31)]));
  assert.deepStrictEqual(S.loadTrash(dir, now).map(i => i.note.id), ['new']);
});
