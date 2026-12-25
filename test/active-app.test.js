const test = require('node:test');
const assert = require('node:assert');
const apps = require('../active-app.js');

test('program names are readable', () => {
  assert.strictEqual(apps.friendlyName('EXCEL.EXE'), 'Excel');
  assert.strictEqual(apps.friendlyName('spotify.exe'), 'Spotify');
});

test('Windows answers with program names only', { skip: process.platform !== 'win32' }, () => {
  for (const app of apps.listOpenApps()) {
    assert.deepStrictEqual(Object.keys(app), ['exe', 'name']);
    assert.ok(!/[\\/]/.test(app.exe));
  }
  const active = apps.getActiveApp();
  assert.ok(active === undefined || active === null || /^[^\\/]+$/.test(active));
  apps.watchActiveApp(() => {}, 50)();
});
