/**
 * Finds a time such as "tomorrow 3pm" or "in 20 minutes" in a quickly typed note.
 * Works offline, with no DOM access, so it can be tested in plain Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QuickParse = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MINUTE = 60 * 1000;
  const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const PART_HOURS = { morning: 9, afternoon: 15, evening: 18, night: 20 };
  const MONTH = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';

  const RELATIVE = /\bin\s+(an?|half an|\d{1,3})\s*(minutes?|mins?|hours?|hrs?|h|days?|weeks?)\b/i;
  // "sat" and "sun" alone are ordinary words, so they need "on", "next" or "this" in front
  const WEEKDAY = /\b(?:(on|next|this|every)\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday|mon|tues?|wed|thu(?:rs?)?|fri)\b|\b(on|next|this|every)\s+(sat|sun)\b/i;
  const NEAR_DAY = /\b(today|tonight|tomorrow|tmrw?|next week)\b/i;
  const DAY_PART = /\b(?:(?:in the|this|every)\s+)?(morning|afternoon|evening|night)\b/i;
  const EVERY = /\bevery\s+(day|weekday|week|month)\b(?:\s+on\s+the\s+(\d{1,2})(?:st|nd|rd|th)?\b)?/i;
  const DAY_MONTH = new RegExp(`\\b(?:on\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MONTH}\\b`, 'i');
  const MONTH_DAY = new RegExp(`\\b(?:on\\s+)?${MONTH}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?!:)`, 'i');
  const CLOCK = /(?:\b(?:at|by)\s+|@\s*)?\b(?:(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b|(\d{1,2}):(\d{2})\b(?![:\d])|(noon|midday)\b)/i;
  // "at 7 tomorrow" is a time, "at 7 houses" is not
  const AT_HOUR = /(?:\bat\s+|@\s*)(\d{1,2})\b(?![:.,]?\d|\s*[%$€£/-]|\s*(?!(?:today|tonight|tomorrow|tmr|on|in|this|next|sun|mon|tue|wed|thu|fri|sat))[a-z])/i;

  function dayAfter(now, days) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return d;
  }

  function findDay(text, now) {
    let m = text.match(NEAR_DAY);
    if (m) {
      const word = m[1].toLowerCase();
      if (word === 'today') return { m, date: dayAfter(now, 0), isToday: true };
      if (word === 'tonight') return { m, date: dayAfter(now, 0), isToday: true, hour: 20 };
      return { m, date: dayAfter(now, word === 'next week' ? 7 : 1) };
    }
    m = text.match(DAY_MONTH) || text.match(MONTH_DAY);
    if (m) {
      const [day, name] = /^\d/.test(m[1]) ? [m[1], m[2]] : [m[2], m[1]];
      const month = MONTHS.indexOf(name.slice(0, 3).toLowerCase());
      const date = new Date(now.getFullYear(), month, Number(day));
      if (date < dayAfter(now, 0)) date.setFullYear(date.getFullYear() + 1);
      return date.getMonth() === month && Number(day) > 0 ? { m, date } : null;
    }
    m = text.match(WEEKDAY);
    if (!m) return null;
    const target = DAYS.indexOf((m[2] || m[4]).slice(0, 3).toLowerCase());
    let days = (target - now.getDay() + 7) % 7;
    if ((m[1] || m[3] || '').toLowerCase() === 'next') {
      // "next Friday" is the Friday of the coming calendar week, which starts on Monday
      const untilMonday = (8 - now.getDay()) % 7 || 7;
      days = untilMonday + (target + 6) % 7;
    }
    return { m, date: dayAfter(now, days), repeatsWeekly: days === 0 };
  }

  function findClock(text) {
    let m = text.match(CLOCK);
    if (m) {
      if (m[6]) return { m, hour: 12, minute: 0 };
      let hour = Number(m[1] || m[4]);
      const minute = Number(m[2] || m[5] || 0);
      if (m[3]) {
        if (hour < 1 || hour > 12) return null;
        hour = hour % 12 + (m[3].toLowerCase() === 'pm' ? 12 : 0);
      }
      return hour < 24 && minute < 60 ? { m, hour, minute } : null;
    }
    m = text.match(AT_HOUR);
    const hour = m && Number(m[1]);
    if (!m || hour > 23) return null;
    // "at 3" nearly always means the afternoon
    return { m, hour: hour >= 1 && hour <= 7 ? hour + 12 : hour, minute: 0, spoken: hour };
  }

  const REPEATS = { day: 'daily', weekday: 'weekdays', week: 'weekly', month: 'monthly' };

  /**
   * The next time a repeating reminder is due after `now`, keeping its time of day.
   * `day` is the day of the month for monthly ones, so the 31st returns to the 31st after a short month.
   */
  function nextRepeat(from, repeat, now = Date.now(), day = new Date(from).getDate()) {
    const date = new Date(from);
    do {
      if (repeat === 'monthly') {
        date.setDate(1);
        date.setMonth(date.getMonth() + 1);
        date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()));
      } else {
        date.setDate(date.getDate() + (repeat === 'weekly' ? 7 : 1));
      }
    } while (date.getTime() <= now || (repeat === 'weekdays' && date.getDay() % 6 === 0));
    return date.getTime();
  }

  /** Returns { time, text, repeat } where text is the input without the time phrase, or null. */
  function parseReminder(input, nowMs = Date.now()) {
    const now = new Date(nowMs);
    // Blank out links, keeping positions, so numbers inside them are not read as times
    const text = input.replace(/https?:\/\/\S+/g, url => ' '.repeat(url.length));
    const found = [];
    let time = null;
    let repeat = null;
    let repeatDay;

    const relative = text.match(RELATIVE);
    const unit = relative && relative[2][0].toLowerCase();
    const amount = relative && (/^half/i.test(relative[1]) ? 0.5 : /^an?$/i.test(relative[1]) ? 1 : Number(relative[1]));
    if (relative && (unit === 'm' || unit === 'h')) {
      found.push(relative);
      time = nowMs + amount * (unit === 'm' ? 1 : 60) * MINUTE;
    } else {
      const day = relative
        ? { m: relative, date: dayAfter(now, Math.ceil(amount * (unit === 'w' ? 7 : 1))) }
        : findDay(text, now);
      const clock = findClock(text);
      let part = text.match(DAY_PART);
      if (part && !day && !/^(this|every)/i.test(part[0])) part = null; // "morning run" is not a time
      const every = text.match(EVERY);
      if (!day && !clock && !part && !every) return null;
      if (every) {
        found.push(every);
        repeat = REPEATS[every[1].toLowerCase()];
      } else if (day && /^every/i.test(day.m[0])) {
        repeat = 'weekly';
      } else if (part && /^every/i.test(part[0])) {
        repeat = 'daily';
      }

      const date = day ? new Date(day.date) : dayAfter(now, 0);
      if (every && every[2] && repeat === 'monthly') {
        repeatDay = Number(every[2]);
        if (repeatDay < 1 || repeatDay > 31) return null;
        date.setDate(Math.min(repeatDay, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()));
      }
      if (day) found.push(day.m);
      if (part) found.push(part);
      if (clock) {
        found.push(clock.m);
        let hour = clock.hour;
        if (clock.spoken && clock.spoken < 12) {
          // "tonight at 9" and "at 7 in the morning" say which half of the day is meant
          const half = part ? part[1].toLowerCase() : day && day.hour ? 'night' : '';
          if (half) hour = clock.spoken + (half === 'morning' ? 0 : 12);
        }
        date.setHours(hour, clock.minute);
      } else {
        date.setHours(part ? PART_HOURS[part[1].toLowerCase()] : (day && day.hour) || (day && day.isToday ? 18 : 9));
      }
      time = date.getTime();
      if (time <= nowMs) {
        if (repeat && !day) time = repeatDay ? nextRepeat(time, repeat, nowMs, repeatDay) : date.setDate(date.getDate() + 1);
        else if (day && day.repeatsWeekly) time = date.setDate(date.getDate() + 7);
        else if (!day && !part) time = date.setDate(date.getDate() + 1);
        else if (!clock) time = nowMs + 60 * MINUTE; // "today" or "tonight", already late
        else return null;
      }
    }
    if (!(time > nowMs)) return null;
    if (repeat === 'weekdays' && new Date(time).getDay() % 6 === 0) time = nextRepeat(time, repeat, nowMs);

    let rest = input;
    found.sort((a, b) => b.index - a.index).forEach(m => {
      rest = rest.slice(0, m.index) + rest.slice(m.index + m[0].length);
    });
    rest = rest.replace(/[ \t]{2,}/g, ' ').replace(/\s+([,.;!?])/g, '$1').replace(/^[\s,;:-]+|[\s,;:-]+$/g, '');
    const result = { time, text: rest };
    if (repeat) result.repeat = repeat;
    if (repeatDay) result.repeatDay = repeatDay;
    return result;
  }

  return { parseReminder, nextRepeat };
});
