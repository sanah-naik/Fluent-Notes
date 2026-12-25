const test = require('node:test');
const assert = require('node:assert');
const { parseReminder, nextRepeat } = require('../quick-parse.js');

const NOW = new Date(2026, 11, 23, 10, 30).getTime(); // Wednesday 23 December 2026, 10:30
const at = (y, mo, d, h, mi = 0) => new Date(y, mo - 1, d, h, mi).getTime();
const check = (input, time, text) => {
  const r = parseReminder(input, NOW);
  assert.ok(r, `nothing found in: ${input}`);
  assert.strictEqual(new Date(r.time).toString(), new Date(time).toString(), input);
  if (text !== undefined) assert.strictEqual(r.text, text);
};

test('days and times in either order', () => {
  check('call the bank tomorrow 3pm', at(2026, 12, 24, 15), 'call the bank');
  check('at 3:30 pm tomorrow, call the bank', at(2026, 12, 24, 15, 30), 'call the bank');
  check('Tomorrow evening water plants', at(2026, 12, 24, 18), 'water plants');
  check('pay rent tomorrow', at(2026, 12, 24, 9), 'pay rent');
  check('send report today', at(2026, 12, 23, 18));
  check('run at 7 tomorrow morning', at(2026, 12, 24, 7), 'run');
  check('movie tonight at 9', at(2026, 12, 23, 21));
});

test('times alone mean the next time the clock shows them', () => {
  check('standup 11:15', at(2026, 12, 23, 11, 15), 'standup');
  check('standup at 9am', at(2026, 12, 24, 9));
  check('gym at 6 on friday', at(2026, 12, 25, 18), 'gym');
  check('gym at 6', at(2026, 12, 23, 18), 'gym');
  check('lunch at noon', at(2026, 12, 23, 12), 'lunch');
});

test('relative times', () => {
  check('tea in 5 minutes', NOW + 5 * 60e3, 'tea');
  check('in half an hour check oven', NOW + 30 * 60e3, 'check oven');
  check('in 2h leave', NOW + 120 * 60e3, 'leave');
  check('renew in 2 weeks', at(2027, 1, 6, 9));
  check('renew in 3 days at 14:00', at(2026, 12, 26, 14));
});

test('weekdays and dates', () => {
  check('report friday', at(2026, 12, 25, 9), 'report');
  check('report next friday 2pm', at(2027, 1, 1, 14), 'report');
  check('lunch wednesday 1pm', at(2026, 12, 23, 13));
  check('call wednesday 9am', at(2026, 12, 30, 9));
  check('party on sat', at(2026, 12, 26, 9), 'party');
  check('dentist 5 jan 10am', at(2027, 1, 5, 10), 'dentist');
  check('dentist on January 5th', at(2027, 1, 5, 9), 'dentist');
});

test('ordinary text is left alone', () => {
  for (const text of ['buy milk', 'every little helps', 'cat sat on the mat', 'morning run plan', 'look at 5 houses', 'at 50% off', 'may be late',
    'room 12', 'ratio 16:9', 'https://a.b/tomorrow/3pm', 'code 99:99', 'today 9am', '31 feb', '']) {
    assert.strictEqual(parseReminder(text, NOW), null, text);
  }
});

test('repeating reminders', () => {
  const repeats = (input, time, repeat, text) => {
    check(input, time, text);
    assert.strictEqual(parseReminder(input, NOW).repeat, repeat, input);
  };
  repeats('vitamins every day 9pm', at(2026, 12, 23, 21), 'daily', 'vitamins');
  repeats('vitamins every day', at(2026, 12, 24, 9), 'daily', 'vitamins');
  repeats('every morning stretch', at(2026, 12, 24, 9), 'daily', 'stretch');
  repeats('timesheet every friday 4pm', at(2026, 12, 25, 16), 'weekly', 'timesheet');
  repeats('standup every weekday at 9:15', at(2026, 12, 24, 9, 15), 'weekdays', 'standup');
  repeats('rent every month on the 1st', at(2027, 1, 1, 9), 'monthly', 'rent');
  assert.strictEqual(parseReminder('call tomorrow 3pm', NOW).repeat, undefined);
  assert.strictEqual(parseReminder('thank every one', NOW), null);
});

test('next repeat', () => {
  const next = (from, repeat, now, day) => new Date(nextRepeat(from, repeat, now, day)).toString();
  const is = (...args) => new Date(at(...args)).toString();
  assert.strictEqual(next(at(2026, 12, 20, 9), 'daily', NOW), is(2026, 12, 24, 9));
  assert.strictEqual(next(at(2026, 12, 25, 9), 'weekdays', at(2026, 12, 25, 9)), is(2026, 12, 28, 9));
  assert.strictEqual(next(at(2026, 12, 16, 9), 'weekly', NOW), is(2026, 12, 30, 9));
  assert.strictEqual(next(at(2027, 1, 31, 9), 'monthly', at(2027, 1, 31, 9)), is(2027, 2, 28, 9));
  assert.strictEqual(next(at(2027, 2, 28, 9), 'monthly', at(2027, 2, 28, 9), 31), is(2027, 3, 31, 9));
});
