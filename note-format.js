/**
 * Note text model: parsing, saving, editing and rendering.
 *
 * A note is stored as plain text (`content`) plus an optional `formats` map that holds
 * bold / italic / underline / strikethrough as offsets: { "<line>": [[start, end, "bi"], ...] }.
 * Keeping styles outside the text means characters such as * or ~ in a note are never altered.
 *
 * No DOM access here, so everything can be tested in plain Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NoteFormat = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MAX_INDENT = 6;
  const FLAGS = 'bius';
  const TAGS = { b: 'b', i: 'i', u: 'u', s: 's' };
  const CHECKED = /^(?:[•-]\s*)?(?:\[[xX]\]|✓)\s*/;
  const UNCHECKED = /^(?:[•-]\s*)?\[\s*\]\s*/;
  const BULLET = /^(?:•\s*|-\s+)/;

  // --- Runs: [{ t: text, f: flags }] ---
  const textOf = line => line.runs.map(r => r.t).join('');

  function mergeRuns(runs) {
    const out = [];
    for (const r of runs) {
      if (!r.t) continue;
      const last = out[out.length - 1];
      if (last && last.f === r.f) last.t += r.t;
      else out.push({ t: r.t, f: r.f });
    }
    return out;
  }

  function sliceRuns(runs, from, to) {
    const out = [];
    let pos = 0;
    for (const r of runs) {
      const a = Math.max(from, pos);
      const b = Math.min(to, pos + r.t.length);
      if (a < b) out.push({ t: r.t.slice(a - pos, b - pos), f: r.f });
      pos += r.t.length;
    }
    return out;
  }

  const normFlags = f => FLAGS.split('').filter(x => String(f).includes(x)).join('');

  function makeLine(type, text, extra) {
    return Object.assign({ type, indent: 0, checked: false, runs: text ? [{ t: text, f: '' }] : [] }, extra);
  }

  // --- Plain text <-> model ---
  function parseLine(raw) {
    const lead = raw.match(/^[ \t]*/)[0];
    const indent = Math.min(MAX_INDENT, Math.floor(lead.replace(/\t/g, '  ').length / 2));
    const rest = raw.slice(lead.length);
    if (CHECKED.test(rest)) return makeLine('check', rest.replace(CHECKED, ''), { indent, checked: true });
    if (UNCHECKED.test(rest)) return makeLine('check', rest.replace(UNCHECKED, ''), { indent });
    if (BULLET.test(rest)) return makeLine('bullet', rest.replace(BULLET, ''), { indent });
    return makeLine('text', raw);
  }

  function parse(content, formats) {
    return String(content || '').split('\n').map((raw, i) => {
      const line = parseLine(raw);
      const spans = formats && formats[i];
      if (Array.isArray(spans)) {
        const text = textOf(line);
        const runs = [];
        let pos = 0;
        for (const [start, end, f] of spans) {
          const a = Math.max(pos, Math.min(start, text.length));
          const b = Math.max(a, Math.min(end, text.length));
          runs.push({ t: text.slice(pos, a), f: '' }, { t: text.slice(a, b), f: normFlags(f) });
          pos = b;
        }
        runs.push({ t: text.slice(pos), f: '' });
        line.runs = mergeRuns(runs);
      }
      return line;
    });
  }

  function linePrefix(line) {
    if (line.type === 'text') return '';
    return '  '.repeat(line.indent) + (line.type === 'bullet' ? '• ' : line.checked ? '[x] ' : '[ ] ');
  }

  function serialize(model) {
    const formats = {};
    const content = model.map((line, i) => {
      const full = textOf(line);
      const raw = linePrefix(line) + (line.type === 'text' ? full : full.trimStart());
      // Offsets are relative to the text as it will be parsed back
      const shift = full.length - textOf(parseLine(raw)).length;
      const spans = [];
      let pos = -shift;
      for (const r of line.runs) {
        const start = Math.max(0, pos);
        pos += r.t.length;
        if (r.f && pos > start) spans.push([start, pos, r.f]);
      }
      if (spans.length) formats[i] = spans;
      return raw;
    }).join('\n');
    return { content, formats: Object.keys(formats).length ? formats : null };
  }

  // --- Editing. Positions are { line, off }; each function returns { model, sel } ---
  const clone = model => model.map(l => ({ ...l, runs: l.runs.map(r => ({ ...r })) }));

  function deleteRange(model, start, end) {
    const m = clone(model);
    const first = m[start.line];
    const tail = sliceRuns(m[end.line].runs, end.off, Infinity);
    first.runs = mergeRuns([...sliceRuns(first.runs, 0, start.off), ...tail]);
    m.splice(start.line + 1, end.line - start.line);
    return { model: m, sel: { ...start } };
  }

  function insertText(model, start, end, text) {
    const m = deleteRange(model, start, end).model;
    const line = m[start.line];
    const before = sliceRuns(line.runs, 0, start.off);
    const after = sliceRuns(line.runs, start.off, Infinity);
    const parts = String(text).replace(/\r\n?/g, '\n').split('\n');

    if (parts.length === 1) {
      const f = before.length ? before[before.length - 1].f : '';
      line.runs = mergeRuns([...before, { t: parts[0], f }, ...after]);
      return { model: m, sel: { line: start.line, off: start.off + parts[0].length } };
    }

    const added = parts.map(parseLine);
    const isBlank = !before.length;
    if (line.type !== 'text') {
      // Plain lines pasted into a list become list items
      added.forEach((l, i) => {
        if (l.type === 'text' && (i === 0 || textOf(l).trim())) {
          added[i] = makeLine(line.type, textOf(l).trimStart(), { indent: line.indent });
        }
      });
    }
    const head = added[0];
    if (isBlank && line.type === 'text') Object.assign(line, { type: head.type, indent: head.indent, checked: head.checked });
    line.runs = mergeRuns([...before, ...head.runs]);
    const last = added[added.length - 1];
    const off = textOf(last).length;
    last.runs = mergeRuns([...last.runs, ...after]);
    m.splice(start.line + 1, 0, ...added.slice(1));
    return { model: m, sel: { line: start.line + added.length - 1, off } };
  }

  function outdentOrPlain(line) {
    if (line.indent > 0) line.indent--;
    else Object.assign(line, { type: 'text', checked: false });
  }

  function enter(model, start, end) {
    const m = deleteRange(model, start, end).model;
    const line = m[start.line];
    if (line.type !== 'text' && !textOf(line).trim()) {
      outdentOrPlain(line);
      return { model: m, sel: { line: start.line, off: 0 } };
    }
    const next = { ...line, checked: false, runs: sliceRuns(line.runs, start.off, Infinity) };
    line.runs = sliceRuns(line.runs, 0, start.off);
    // Pressing Enter at the very start pushes the item down, so its tick goes with it
    if (start.off === 0 && line.checked) { next.checked = true; line.checked = false; }
    m.splice(start.line + 1, 0, next);
    return { model: m, sel: { line: start.line + 1, off: 0 } };
  }

  /** Backspace with the caret at the start of a line. Returns null when there is nothing to do. */
  function backspaceAtStart(model, lineIdx) {
    const m = clone(model);
    const line = m[lineIdx];
    if (line.type !== 'text') {
      outdentOrPlain(line);
      return { model: m, sel: { line: lineIdx, off: 0 } };
    }
    if (lineIdx === 0) return null;
    const prev = { line: lineIdx - 1, off: textOf(m[lineIdx - 1]).length };
    return deleteRange(m, prev, { line: lineIdx, off: 0 });
  }

  function indentLines(model, start, end, delta) {
    const m = clone(model);
    const shift = { [start.line]: 0, [end.line]: 0 };
    for (let i = start.line; i <= end.line; i++) {
      const line = m[i];
      if (line.type !== 'text') {
        line.indent = Math.max(0, Math.min(MAX_INDENT, line.indent + delta));
      } else if (delta > 0) {
        line.runs = mergeRuns([{ t: '  ', f: '' }, ...line.runs]);
        shift[i] = 2;
      } else {
        const n = textOf(line).match(/^ {0,2}/)[0].length;
        line.runs = sliceRuns(line.runs, n, Infinity);
        shift[i] = -n;
      }
    }
    const move = p => ({ line: p.line, off: Math.max(0, p.off + shift[p.line]) });
    return { model: m, sel: move(start), selEnd: move(end) };
  }

  /** Turns the selected lines into `type`, or back into plain text if they all are already. */
  function toggleType(model, start, end, type) {
    const m = clone(model);
    const lines = m.slice(start.line, end.line + 1);
    const target = lines.every(l => l.type === type) ? 'text' : type;
    lines.forEach(l => Object.assign(l, { type: target, checked: false, indent: target === 'text' ? 0 : l.indent }));
    return { model: m, sel: { ...start }, selEnd: { ...end } };
  }

  function toggleFlag(model, start, end, flag) {
    const m = clone(model);
    const pieces = [];
    for (let i = start.line; i <= end.line; i++) {
      const a = i === start.line ? start.off : 0;
      const b = i === end.line ? end.off : Infinity;
      pieces.push({ line: m[i], a, b, mid: sliceRuns(m[i].runs, a, b) });
    }
    const all = pieces.every(p => p.mid.every(r => r.f.includes(flag)));
    for (const { line, a, b, mid } of pieces) {
      mid.forEach(r => { r.f = all ? r.f.replace(flag, '') : normFlags(r.f + flag); });
      line.runs = mergeRuns([...sliceRuns(line.runs, 0, a), ...mid, ...sliceRuns(line.runs, b, Infinity)]);
    }
    return { model: m, sel: { ...start }, selEnd: { ...end } };
  }

  /** Ticks / unticks one checklist line of a stored note. */
  function toggleCheck(content, lineIdx) {
    const lines = String(content || '').split('\n');
    if (lines[lineIdx] === undefined) return content;
    const line = parseLine(lines[lineIdx]);
    if (line.type !== 'check') return content;
    line.checked = !line.checked;
    lines[lineIdx] = linePrefix(line) + textOf(line);
    return lines.join('\n');
  }

  // --- Output ---
  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ESCAPES[c]);

  function runsToHtml(runs) {
    return runs.map(r => {
      const tags = r.f.split('').map(f => TAGS[f]).filter(Boolean);
      return tags.map(t => `<${t}>`).join('') + escapeHtml(r.t) + tags.reverse().map(t => `</${t}>`).join('');
    }).join('');
  }

  function runsToLinkedHtml(runs) {
    const text = runs.map(r => r.t).join('');
    let html = '';
    let pos = 0;
    for (const match of text.matchAll(/https?:\/\/[^\s<>"]+/g)) {
      const url = match[0].replace(/[.,;:!?)\]']+$/, '');
      const end = match.index + url.length;
      html += runsToHtml(sliceRuns(runs, pos, match.index));
      html += `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="peek-link">${runsToHtml(sliceRuns(runs, match.index, end))}</a>`;
      pos = end;
    }
    return html + runsToHtml(sliceRuns(runs, pos, Infinity));
  }

  function toMarkdown(model) {
    const MARKS = { b: ['**', '**'], i: ['*', '*'], u: ['<u>', '</u>'], s: ['~~', '~~'] };
    return model.map(line => {
      const body = line.runs.map(r => {
        if (!r.f || !r.t.trim()) return r.t;
        const [, lead, core, trail] = r.t.match(/^(\s*)([\s\S]*?)(\s*)$/);
        const marks = r.f.split('').map(f => MARKS[f]);
        return lead + marks.map(m => m[0]).join('') + core + marks.reverse().map(m => m[1]).join('') + trail;
      }).join('');
      if (line.type === 'text') return body;
      return '  '.repeat(line.indent) + (line.type === 'bullet' ? '- ' : line.checked ? '- [x] ' : '- [ ] ') + body;
    }).join('\n');
  }

  return {
    parse, parseLine, serialize, textOf, mergeRuns, makeLine,
    deleteRange, insertText, enter, backspaceAtStart, indentLines, toggleType, toggleFlag, toggleCheck,
    escapeHtml, runsToHtml, runsToLinkedHtml, toMarkdown
  };
});
