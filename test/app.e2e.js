/**
 * Drives the real app in a hidden window against a throwaway folder. Run with: npm run test:app
 * That runs the two independent groups below (editor, features, capture) side by side.
 * Set SHOTS=<folder> to also save screenshots.
 */
const { app, BrowserWindow, ipcMain, shell, session } = require('electron');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const group = process.argv.at(-1);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fluent-notes-e2e-'));
process.env.FLUENT_NOTES_TEST_DIR = dir;
const file = name => path.join(dir, name);
const note = (id, content, extra) => ({
  id, title: id, content, color: 'blue', tag: 'none', isPinned: false,
  pinnedPos: { x: 300, y: 200 }, fontStyle: 'clean', updatedAt: Date.now(), ...extra
});
fs.writeFileSync(file('notes.json'), JSON.stringify([
  group === 'editor' ? note('a', 'hello world') : note('a', 'hello worldxy', { formats: { 0: [[0, 3, 'b']] } }),
  note('b', '  [ ] indented\n[ ] plain'),
  note('p', '[ ] pinned task', { isPinned: true, color: 'mint', tag: 'guide' })
]));

const opened = [];
shell.openExternal = async url => { opened.push(url); };
const mouse = [true]; // the window starts click-through
ipcMain.on('set-ignore-mouse-events', (e, ignore) => mouse.push(ignore));
require('../main.js');

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(check, what) {
  for (let i = 0; i < 60; i++) {
    if (await check()) return;
    await sleep(50);
  }
  throw new Error(`Timed out waiting for: ${what}`);
}

let win;
const js = code => win.webContents.executeJavaScript(code, true);
const disk = () => JSON.parse(fs.readFileSync(file('notes.json'), 'utf8'));
const saved = id => disk().find(n => n.id === id);
const click = sel => js(`document.querySelector(${JSON.stringify(sel)}).click()`);
const isShown = sel => js(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return r.width > 0 && r.height > 0; })()`);
const open = async id => {
  await click(`.dock-tab-item[data-id="${id}"]`);
  await until(() => isShown('#editor-window'), `editor for ${id}`);
};
const close = () => click('#btn-close-note');
const editorHtml = () => js(`document.querySelector('#note-body-input').innerHTML`);
const select = (l1, o1, l2 = l1, o2 = o1) => js(`(() => {
  const at = (l, o) => {
    const span = document.querySelectorAll('#note-body-input .editor-line-text')[l];
    const w = document.createTreeWalker(span, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) { if (o <= n.data.length) return [n, o]; o -= n.data.length; }
    return [span, 0];
  };
  document.querySelector('#note-body-input').focus();
  getSelection().setBaseAndExtent(...at(${l1}, ${o1}), ...at(${l2}, ${o2}));
})()`);
const paste = text => js(`(() => {
  const data = new DataTransfer();
  data.setData('text/plain', ${JSON.stringify(text)});
  document.querySelector('#note-body-input').dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
})()`);
async function key(keyCode, ...modifiers) {
  win.webContents.sendInputEvent({ type: 'keyDown', keyCode, modifiers });
  if (!modifiers.includes('control')) {
    const char = { Enter: '\r', Space: ' ' }[keyCode] || (keyCode.length === 1 ? keyCode : null);
    if (char) win.webContents.sendInputEvent({ type: 'char', keyCode: char, modifiers });
  }
  win.webContents.sendInputEvent({ type: 'keyUp', keyCode, modifiers });
  await sleep(25);
}
const type = async text => { for (const c of text) await key(c); };
const expectSaved = async (id, content) => {
  await until(() => saved(id).content === content, `${id} = ${JSON.stringify(content)}`).catch(async () => {
    assert.strictEqual(saved(id).content, content);
  });
};
async function mouseTo(sel) {
  await js(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();
    const x = r.x + r.width / 2, y = r.y + r.height / 2;
    (document.elementFromPoint(x, y) || document.body).dispatchEvent(new MouseEvent('mousemove', { clientX: x, clientY: y, bubbles: true })); })()`);
  await sleep(40);
}
const mouseAway = async () => {
  await js(`document.body.dispatchEvent(new MouseEvent('mousemove', { clientX: 700, clientY: 20, bubbles: true }))`);
  await sleep(40);
};
async function shot(name) {
  if (!process.env.SHOTS) return;
  await sleep(350);
  await win.webContents.capturePage(); // a hidden window's first capture can be an old frame
  await sleep(100);
  fs.writeFileSync(path.join(process.env.SHOTS, `${name}.png`), (await win.webContents.capturePage()).toPNG());
}
async function reload() {
  const loaded = new Promise(r => win.webContents.once('did-finish-load', r));
  win.reload();
  await loaded;
  await sleep(300);
}

const groups = { editor: {
  'pasting several lines keeps them all': async () => {
    await open('a');
    await select(0, 5);
    await paste(' one\r\ntwo\r\nthree');
    await expectSaved('a', 'hello one\ntwo\nthree world');
  },
  'undo and redo': async () => {
    await key('Z', 'control');
    await expectSaved('a', 'hello world');
    await key('Y', 'control');
    await expectSaved('a', 'hello one\ntwo\nthree world');
    await key('Z', 'control');
    await expectSaved('a', 'hello world');
  },
  'formatting is saved, reopened and shown in the preview': async () => {
    await select(0, 0, 0, 5);
    await click('#btn-format-bold');
    await select(0, 3, 0, 8);
    await key('I', 'control');
    await close();
    await until(() => saved('a').formats, 'formats');
    assert.strictEqual(saved('a').content, 'hello world');
    await reload();
    await open('a');
    assert.match(await editorHtml(), /<b>hel<\/b><b><i>lo<\/i><\/b><i> wo<\/i>rld/);
    await close();
    await js(`document.querySelector('.dock-tab-item[data-id=a]').dispatchEvent(new MouseEvent('mouseenter'))`);
    assert.match(await js(`document.querySelector('#peek-body').innerHTML`), /<b>hel<\/b>/);
  },
  'typing with bold switched on is saved': async () => {
    await open('a');
    await select(0, 11);
    await key('B', 'control');
    await type('xy');
    await expectSaved('a', 'hello worldxy');
    await until(() => JSON.stringify(saved('a').formats).includes('[11,13,"b"]'), 'typed bold');
    await close();
  },
  'typing, lists, enter, tab, backspace and multi-line delete': async () => {
    await click('#btn-add-note');
    await until(() => disk().length === 4, 'new note');
    const id = disk()[0].id;
    await type('ab');
    await key('Enter');
    await type('- cd');
    await key('Enter');
    await key('Tab');
    await type('ef');
    await expectSaved(id, 'ab\n• cd\n  • ef');
    await key('Enter');
    await key('Enter');
    await key('Enter');
    await type('[] gh');
    await expectSaved(id, 'ab\n• cd\n  • ef\n[ ] gh');
    await click('#note-body-input .editor-checkbox-btn');
    await expectSaved(id, 'ab\n• cd\n  • ef\n[x] gh');
    await select(1, 0);
    await key('Backspace');
    await key('Backspace');
    await expectSaved(id, 'abcd\n  • ef\n[x] gh');
    await select(0, 2, 2, 1);
    await key('Backspace');
    await expectSaved(id, 'abh');
    await select(0, 0, 0, 3);
    await key('Backspace');
    await expectSaved(id, '');
    await type('ok');
    await expectSaved(id, 'ok');
    await js(`document.execCommand('insertHTML', false, '<p>one</p><p>two</p>')`);
    await until(() => /one[\s\S]*two/.test(saved(id).content), 'browser-inserted blocks are saved');
    await shot('editor');
    await click('#btn-delete-note');
    await until(() => disk().length === 3, 'deleted');
    await click('#btn-toast-dismiss');
  },
  }, capture: {
  'an open note leaves the rest of the screen usable': async () => {
    await open('a');
    await mouseAway();
    assert.strictEqual(mouse.at(-1), true);
    assert.ok(await isShown('#editor-window'));
    await mouseTo('#note-body-input');
    assert.strictEqual(mouse.at(-1), false);
  },
  'ticking the open note from its pinned card or preview is not overwritten': async () => {
    await open('p');
    await select(0, 11);
    await type('!');
    await click('.pinned-note-card .interactive-check');
    await expectSaved('p', '[x] pinned task!');
    assert.ok(await js(`!!document.querySelector('#note-body-input .checklist-item.checked')`));
    await type('?');
    await sleep(350);
    assert.match(saved('p').content, /^\[x\] /);
    await key('Z', 'control');
    await key('Z', 'control');
    await until(() => saved('p').content.startsWith('[ ]'), 'undo the tick');
  },
  'clicking another tab straight after typing opens it': async () => {
    await open('a');
    await select(0, 0);
    await type('Q');
    const at = await js(`(() => { const r = document.querySelector('.dock-tab-item[data-id=b]').getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; })()`);
    win.webContents.sendInputEvent({ type: 'mouseMove', ...at });
    win.webContents.sendInputEvent({ type: 'mouseDown', button: 'left', clickCount: 1, ...at });
    await sleep(400); // a slow click: the autosave fires while the button is down
    win.webContents.sendInputEvent({ type: 'mouseUp', button: 'left', clickCount: 1, ...at });
    await until(() => js(`document.querySelector('#note-title-input').value === 'b'`), 'note b');
    assert.match(saved('a').content, /^Q/);
    await close();
  },
  'notes follow their app, on the dock and pinned': async () => {
    const tabs = () => js(`[...document.querySelectorAll('.dock-tab-item')].map(t => t.dataset.id).join()`);
    ipcMain.removeHandler('list-open-apps');
    ipcMain.handle('list-open-apps', () => [{ exe: 'excel.exe', name: 'Excel' }, { exe: 'x.exe', name: '<b>X' }]);
    await open('p');
    await click('#btn-note-app');
    await until(() => js(`document.querySelectorAll('#app-list button').length === 3`), 'app list');
    await shot('apps');
    await click('#app-list [data-exe="excel.exe"]');
    await until(() => saved('p').app, 'app saved');
    assert.deepStrictEqual(saved('p').app, { exe: 'excel.exe', name: 'Excel' });
    await close();
    win.webContents.send('active-app-changed', 'chrome.exe');
    await sleep(60);
    assert.strictEqual(await tabs(), 'a,b');
    assert.ok(await js(`!document.querySelector('.pinned-note-card')`));
    assert.strictEqual(await js(`document.querySelector('#btn-other-apps').textContent`), '+1');
    await shot('other-app');
    await click('#btn-other-apps');
    assert.strictEqual(await tabs(), 'a,b,p');
    win.webContents.send('active-app-changed', null);
    await sleep(60);
    assert.strictEqual(await tabs(), 'a,b');
    win.webContents.send('trigger-search');
    await sleep(60);
    await type('pinned');
    assert.strictEqual(await tabs(), 'p');
    await click('#btn-dock-search-close');
    win.webContents.send('active-app-changed', 'excel.exe');
    await sleep(60);
    assert.strictEqual(await tabs(), 'p,a,b');
    assert.ok(await isShown('.pinned-note-card'));
    await open('p');
    await click('#btn-note-app');
    await sleep(60);
    await click('#app-list [data-exe=""]');
    await until(() => !saved('p').app, 'detached');
    await close();
    assert.strictEqual(await tabs(), 'a,b,p');
  },
  'repeating reminders come back at their usual time': async () => {
    await open('b');
    await js(`document.querySelector('#reminder-repeat').value = 'daily'; 0`);
    await click('#btn-reminder');
    await shot('repeat');
    await click('[data-remind=tomorrow]');
    await until(() => saved('b').reminderRepeat === 'daily', 'repeat');
    await close();
    await sleep(100);
    const due = disk();
    const time = new Date(Date.now() - 60000).setSeconds(0, 0);
    due.find(n => n.id === 'b').reminderAt = time;
    fs.writeFileSync(file('notes.json'), JSON.stringify(due));
    await reload();
    await until(() => js(`!!document.querySelector('.reminder-card')`), 'card');
    await click('.reminder-card [data-action=snooze]');
    await until(() => saved('b').reminderBase === time, 'snoozed');
    await reload();
    const later = disk();
    later.find(n => n.id === 'b').reminderAt = Date.now() - 1000;
    fs.writeFileSync(file('notes.json'), JSON.stringify(later));
    await reload();
    await until(() => js(`!!document.querySelector('.reminder-card')`), 'card again');
    await click('.reminder-card [data-action=dismiss]');
    const next = new Date(time);
    next.setDate(next.getDate() + 1);
    await until(() => saved('b').reminderAt === next.getTime(), 'next day, same time');
    await open('b');
    await click('#btn-reminder-clear');
    await until(() => !saved('b').reminderRepeat, 'cleared');
    await close();
  },
  'quick capture saves a note with its reminder': async () => {
    win.webContents.send('trigger-quick-capture');
    await until(() => isShown('#quick-capture'), 'box');
    await type('call the bank tomorrow 3pm');
    await shot('capture');
    assert.ok(await isShown('#quick-reminder'));
    await key('Enter');
    await until(() => disk().length === 4, 'captured');
    const note = disk()[0];
    assert.strictEqual(note.title, 'call the bank');
    assert.strictEqual(note.content, 'call the bank tomorrow 3pm');
    assert.strictEqual(new Date(note.reminderAt).getHours(), 15);
    assert.ok(!await isShown('#quick-capture'));
    await click('#btn-undo-delete');
    await until(() => disk().length === 3, 'undone');
  },
  'quick capture keeps unfinished text and can ignore a time': async () => {
    win.webContents.send('trigger-quick-capture');
    await sleep(50);
    await type('film tonight');
    await key('Escape');
    assert.ok(!await isShown('#quick-capture'));
    win.webContents.send('trigger-quick-capture');
    await sleep(50);
    assert.strictEqual(await js(`document.querySelector('#quick-input').value`), 'film tonight');
    await click('#btn-quick-no-reminder');
    await key('Enter');
    await until(() => disk().length === 4, 'captured');
    assert.strictEqual(disk()[0].title, 'film tonight');
    assert.strictEqual(disk()[0].reminderAt, undefined);
  },
  'copied text becomes a note once': async () => {
    win.webContents.send('trigger-clip', '  First line\r\n- item\r\n');
    await until(() => disk().length === 5, 'clip');
    assert.strictEqual(disk()[0].title, 'First line');
    assert.strictEqual(disk()[0].content, 'First line\n- item');
    win.webContents.send('trigger-clip', 'First line\n- item');
    win.webContents.send('trigger-clip', '   ');
    await sleep(200);
    assert.strictEqual(disk().length, 5);
    assert.ok(!await isShown('#btn-undo-delete'));
  }
  }, features: {
  'tags can be set and unknown tags are kept': async () => {
    await open('a');
    await js(`(() => { const s = document.querySelector('#note-tag-select'); s.value = 'urgent'; s.dispatchEvent(new Event('change')); })()`);
    await until(() => saved('a').tag === 'urgent', 'tag');
    await close();
    await open('p');
    await close();
    assert.strictEqual(saved('p').tag, 'guide');
    assert.ok(await js(`!!document.querySelector('.tag-chip[data-tag=guide]')`));
  },
  'copy and export each happen once': async () => {
    await open('a');
    const downloads = [];
    session.defaultSession.on('will-download', (e, item) => { e.preventDefault(); downloads.push(item.getFilename()); });
    await js(`window.copies = []; navigator.clipboard.writeText = async t => { copies.push(t); }; 0`);
    await click('#btn-copy-note');
    await click('#btn-export-note');
    await sleep(400);
    assert.deepStrictEqual(downloads, ['a.md']);
    assert.deepStrictEqual(await js('copies'), ['hello worldxy']);
    assert.ok(await js(`!!document.querySelector('#btn-copy-note svg')`));
    await close();
  },
  'indented items tick from the preview': async () => {
    await js(`document.querySelector('.dock-tab-item[data-id=b]').dispatchEvent(new MouseEvent('mouseenter'))`);
    await click('#peek-body .interactive-check');
    await expectSaved('b', '  [x] indented\n[ ] plain');
    await shot('peek');
    await js(`document.querySelector('.dock-tab-item[data-id=b]').dispatchEvent(new MouseEvent('mouseleave'))`);
    await sleep(350);
  },
  'pinned notes are visible, tickable and take the mouse': async () => {
    assert.ok(await isShown('.pinned-note-card'));
    await mouseAway();
    assert.strictEqual(mouse.at(-1), true);
    await mouseTo('.pinned-note-card .pinned-note-title');
    assert.strictEqual(mouse.at(-1), false);
    await click('.pinned-note-card .interactive-check');
    await expectSaved('p', '[x] pinned task');
    await mouseAway();
    assert.strictEqual(mouse.at(-1), true);
  },
  'undo delete is clickable and restores the note': async () => {
    await open('a');
    await click('#btn-delete-note');
    await until(() => disk().length === 2, 'deleted');
    assert.strictEqual(JSON.parse(fs.readFileSync(file('trash.json'))).some(t => t.note.id === 'a'), true);
    await mouseTo('#btn-undo-delete');
    assert.strictEqual(mouse.at(-1), false);
    await click('#btn-undo-delete');
    await until(() => disk().length === 3, 'restored');
    assert.strictEqual(disk()[0].id, 'a');
    assert.ok(saved('a').formats);
  },
  'opening the dock with the hotkey does not block the screen': async () => {
    await mouseAway();
    win.webContents.send('trigger-toggle-collapse');
    await sleep(400);
    win.webContents.send('trigger-toggle-collapse');
    await sleep(400);
    assert.strictEqual(mouse.at(-1), true);
  },
  'global search opens the first match': async () => {
    win.webContents.send('trigger-search');
    await until(() => isShown('#dock-search-popup'), 'search');
    await type('plain');
    await key('Enter');
    await until(() => isShown('#editor-window'), 'editor');
    assert.strictEqual(await js(`document.querySelector('#note-title-input').value`), 'b');
    await close();
    await click('#btn-dock-search-close');
  },
  'reminders appear, survive a restart and can be dismissed': async () => {
    await open('b');
    await click('#btn-reminder');
    await shot('reminder-menu');
    await click('[data-remind=tomorrow]');
    await until(() => saved('b').reminderAt > Date.now(), 'reminder set');
    await close();
    await sleep(100);
    const due = disk();
    due.find(n => n.id === 'b').reminderAt = Date.now() - 1000;
    fs.writeFileSync(file('notes.json'), JSON.stringify(due));
    await reload();
    await until(() => js(`!!document.querySelector('.reminder-card')`), 'reminder card');
    await mouseTo('.reminder-card [data-action=snooze]');
    assert.strictEqual(mouse.at(-1), false);
    await shot('reminder');
    await click('.reminder-card [data-action=snooze]');
    await until(() => saved('b').reminderAt > Date.now(), 'snoozed');
    assert.ok(await js(`!document.querySelector('.reminder-card')`));
  },
  'settings and theme are remembered': async () => {
    await click('#btn-dock-settings');
    await until(() => js(`document.querySelector('#setting-display').options.length > 0`), 'system info');
    await shot('settings');
    await js(`(() => { const s = document.querySelector('#setting-theme'); s.value = 'light'; s.dispatchEvent(new Event('change')); })()`);
    await sleep(100);
    await reload();
    assert.strictEqual(await js(`document.documentElement.dataset.theme`), 'light');
  },
  'recently deleted can be emptied': async () => {
    await click('#btn-add-note');
    await click('#btn-delete-note');
    await click('#btn-dock-settings');
    await click('#btn-open-trash');
    await shot('trash');
    assert.ok(await isShown('.trash-item'));
    await click('#btn-empty-trash');
    assert.ok(await isShown('.trash-item'));
    await click('#btn-empty-trash');
    assert.ok(await js(`!document.querySelector('.trash-item')`));
    await click('#trash-panel .panel-close');
  },
  'web links open in the browser': async () => {
    await open('a');
    await select(0, 0);
    await paste('https://example.com/x ');
    await close();
    await js(`document.querySelector('.dock-tab-item[data-id=a]').dispatchEvent(new MouseEvent('mouseenter'))`);
    await click('#peek-body a');
    await until(() => opened.length, 'link');
    assert.deepStrictEqual(opened, ['https://example.com/x']);
    assert.strictEqual(BrowserWindow.getAllWindows().length, 1);
  },
  'text typed just before closing is saved, and an empty list stays empty': async () => {
    await open('b');
    await select(1, 5);
    await type('!');
    await reload();
    assert.strictEqual(saved('b').content, '  [x] indented\n[ ] plain!');
    for (const id of ['a', 'b', 'p']) await js(`(() => { document.querySelector('.dock-tab-item[data-id=${id}]').dispatchEvent(new MouseEvent('mouseenter')); document.querySelector('#btn-peek-delete').click(); })()`);
    await until(() => disk().length === 0, 'all deleted');
    await reload();
    assert.strictEqual(await js(`document.querySelectorAll('.dock-tab-item').length`), 0);
  }
} };

app.whenReady().then(async () => {
  let failed = 0;
  const problems = [];
  await until(() => (win = BrowserWindow.getAllWindows()[0]), 'window');
  win.webContents.on('console-message', e => {
    if (e.level === 'error' || e.level === 'warning') problems.push(e.message);
  });
  await until(() => js(`!!document.querySelector('.dock-tab-item[data-id=a]')`), 'notes');
  await sleep(200);
  for (const [name, run] of Object.entries(groups[group])) {
    try {
      await run();
      console.log(`ok - ${name}`);
    } catch (err) {
      failed++;
      console.log(`not ok - ${name}\n${err.stack}`);
    }
  }
  if (problems.length) {
    failed++;
    console.log(`not ok - page reported problems:\n${problems.join('\n')}`);
  }
  console.log(failed ? `${failed} failed` : 'All app tests passed');
  win.destroy();
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* the profile can stay locked briefly */ }
  app.exit(failed ? 1 : 0);
}).catch(err => {
  console.log(`not ok - setup\n${err.stack}`);
  app.exit(1);
});
