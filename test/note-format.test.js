const test = require('node:test');
const assert = require('node:assert');
const F = require('../note-format.js');

const at = (line, off) => ({ line, off });
const save = r => F.serialize(r.model).content;

test('plain text survives a round trip untouched', () => {
  for (const text of ['', 'a', 'p*ss**w~~d_1', '  spaced\n\n\ttabbed', '-5 degrees\n---', '• a\n  • b\n[x] c\n    [ ] d', '• ']) {
    const out = F.serialize(F.parse(text));
    assert.strictEqual(out.content, text);
    assert.strictEqual(out.formats, null);
  }
});

test('formatting survives a round trip, including in lists and with symbols', () => {
  for (const text of ['hello **world**', '[ ] hello world', '  • hello world']) {
    const model = F.parse(text);
    const styled = F.toggleFlag(F.toggleFlag(model, at(0, 0), at(0, 5), 'b').model, at(0, 3), at(0, 8), 'i').model;
    const saved = F.serialize(styled);
    assert.strictEqual(saved.content, text);
    const formats = JSON.parse(JSON.stringify(saved.formats));
    assert.deepStrictEqual(F.parse(saved.content, formats), styled);
  }
});

test('offsets stay right when list text has leading spaces or plain text becomes a bullet', () => {
  const list = [{ type: 'bullet', indent: 0, checked: false, runs: [{ t: '  a', f: '' }, { t: 'bc', f: 'b' }] }];
  const one = F.serialize(list);
  assert.deepStrictEqual(F.parse(one.content, one.formats)[0].runs, [{ t: 'a', f: '' }, { t: 'bc', f: 'b' }]);
  const typed = [{ type: 'text', indent: 0, checked: false, runs: [{ t: '- a', f: '' }, { t: 'bc', f: 'b' }] }];
  const two = F.serialize(typed);
  assert.deepStrictEqual(F.parse(two.content, two.formats)[0].runs, [{ t: 'a', f: '' }, { t: 'bc', f: 'b' }]);
});

test('toggling a format twice removes it', () => {
  const m = F.parse('one\ntwo');
  const on = F.toggleFlag(m, at(0, 1), at(1, 2), 'u').model;
  assert.deepStrictEqual(F.toggleFlag(on, at(0, 1), at(1, 2), 'u').model, m);
});

test('pasting several lines keeps every line and the text around the caret', () => {
  const r = F.insertText(F.parse('startend'), at(0, 5), at(0, 5), ' one\r\n[x] two\nthree ');
  assert.strictEqual(save(r), 'start one\n[x] two\nthree end');
  assert.deepStrictEqual(r.sel, at(2, 6));
});

test('pasting plain lines into a checklist makes checklist items', () => {
  assert.strictEqual(save(F.insertText(F.parse('[ ] '), at(0, 0), at(0, 0), 'milk\neggs')), '[ ] milk\n[ ] eggs');
});

test('replacing a selection across lines', () => {
  assert.strictEqual(save(F.insertText(F.parse('abc\ndef\nghi'), at(0, 1), at(2, 2), 'X')), 'aXi');
});

test('enter splits, continues lists and leaves an empty list item', () => {
  assert.strictEqual(save(F.enter(F.parse('[x] ab'), at(0, 1), at(0, 1))), '[x] a\n[ ] b');
  assert.strictEqual(save(F.enter(F.parse('[x] ab'), at(0, 0), at(0, 0))), '[ ] \n[x] ab');
  assert.strictEqual(save(F.enter(F.parse('  • '), at(0, 0), at(0, 0))), '• ');
  assert.strictEqual(save(F.enter(F.parse('• '), at(0, 0), at(0, 0))), '');
});

test('backspace at the start of a line', () => {
  assert.strictEqual(save(F.backspaceAtStart(F.parse('a\n• b'), 1)), 'a\nb');
  const merged = F.backspaceAtStart(F.parse('a\nb'), 1);
  assert.strictEqual(save(merged), 'ab');
  assert.deepStrictEqual(merged.sel, at(0, 1));
  assert.strictEqual(F.backspaceAtStart(F.parse('a'), 0), null);
});

test('indent and outdent', () => {
  const r = F.indentLines(F.parse('• a\nb'), at(0, 0), at(1, 1), 1);
  assert.strictEqual(save(r), '  • a\n  b');
  assert.deepStrictEqual(r.selEnd, at(1, 3));
  assert.strictEqual(save(F.indentLines(r.model, at(0, 0), at(1, 1), -1)), '• a\nb');
});

test('ticking works on indented, dashed and upper-case items', () => {
  assert.strictEqual(F.toggleCheck('a\n  [ ] b', 1), 'a\n  [x] b');
  assert.strictEqual(F.toggleCheck('- [X] b', 0), '[ ] b');
  assert.strictEqual(F.toggleCheck('plain', 0), 'plain');
});

test('html output is escaped and links leave out trailing punctuation', () => {
  const html = F.runsToLinkedHtml(F.parse('<img src=x> https://a.b/?q=1&r="2".')[0].runs);
  assert.ok(!html.includes('<img'));
  assert.ok(html.includes('href="https://a.b/?q=1&amp;r="'));
  assert.ok(F.runsToLinkedHtml(F.parse('see https://a.b/c.')[0].runs).includes('>https://a.b/c</a>.'));
});

test('markdown export', () => {
  const m = F.toggleFlag(F.parse('hi there\n  [x] done\n• x'), at(0, 0), at(0, 3), 'b').model;
  assert.strictEqual(F.toMarkdown(m), '**hi** there\n  - [x] done\n- x');
});
