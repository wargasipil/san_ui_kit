import { describe, expect, it } from 'vitest';
import { en } from '../i18n/en';
import { id } from '../i18n/id';
import { fill, type Lang } from '../i18n/translate';
import {
  addDays,
  addMonths,
  compareYmd,
  daysBetween,
  daysInMonth,
  fromIsoDate,
  isoDate,
  orderRange,
  todayOf,
  weekday,
  ymd,
} from './calendar';
import { formatDate, formatDateLong, formatDateTime, formatMonth, formatRange, typedExample } from './format';
import { dayProblem, holidaySet, isHoliday, timeProblem } from './limits';
import { problemText } from './messages';
import { defaultRangePresets } from './presets';
import { pickerTexts, type PickerTexts } from './texts';
import { formatHm, hourOptions, minuteOptions, parseHm, withHour } from './time';
import { fromLocalDate, isoDateTime, toDateValue, toLocalDate } from './values';

const today = ymd(2026, 12, 13);

describe('calendar', () => {
  it('knows month lengths and weekdays (Monday = 1, Sunday = 7)', () => {
    expect([daysInMonth(2026, 2), daysInMonth(2028, 2), daysInMonth(2026, 6), daysInMonth(2026, 12)]).toEqual([
      28, 29, 30, 31,
    ]);
    expect(weekday(ymd(2026, 12, 18))).toBe(5);
    expect(weekday(ymd(2026, 12, 13))).toBe(7);
    expect(weekday(ymd(2026, 12, 14))).toBe(1);
  });

  it('adds days and months across ends of months and years', () => {
    expect(addDays(ymd(2026, 12, 31), 1)).toEqual(ymd(2027, 1, 1));
    expect(addDays(ymd(2026, 3, 1), -1)).toEqual(ymd(2026, 2, 28));
    expect(addMonths(ymd(2026, 1, 31), 1)).toEqual(ymd(2026, 2, 28));
    expect(addMonths(ymd(2026, 1, 15), -1)).toEqual(ymd(2025, 12, 15));
  });

  it('counts both ends of a period', () => {
    expect(daysBetween(ymd(2026, 11, 14), ymd(2026, 12, 13))).toBe(30);
    expect(daysBetween(today, today)).toBe(1);
    expect(daysBetween(ymd(2026, 12, 13), ymd(2026, 12, 7))).toBe(7);
  });

  it('orders a range: the end before the start swaps them', () => {
    expect(orderRange(ymd(2026, 12, 13), ymd(2026, 12, 1))).toEqual([ymd(2026, 12, 1), ymd(2026, 12, 13)]);
    expect(orderRange(ymd(2026, 12, 1), ymd(2026, 12, 13))).toEqual([ymd(2026, 12, 1), ymd(2026, 12, 13)]);
  });

  it('reads and writes ISO days', () => {
    expect(isoDate(ymd(2026, 6, 3))).toBe('2026-06-03');
    expect(fromIsoDate('2026-06-03')).toEqual(ymd(2026, 6, 3));
    expect(fromIsoDate('2026-06-03T10:00:00Z')).toEqual(ymd(2026, 6, 3));
    expect(fromIsoDate('2026-02-30')).toBeNull();
    expect(fromIsoDate('soon')).toBeNull();
    expect(compareYmd(ymd(2026, 1, 2), ymd(2025, 12, 31))).toBeGreaterThan(0);
  });

  it('takes today in the local time zone', () => {
    expect(todayOf(new Date(2026, 11, 13, 23, 59))).toEqual(today);
  });
});

describe('format', () => {
  it.each([
    ['en', 'Fri, 18 Dec 2026'],
    ['id', 'Jum, 18 Des 2026'],
  ] as const)('formatDate %s', (lang, want) => {
    expect(formatDate(ymd(2026, 12, 18), lang)).toBe(want);
  });

  it('adds the time with a middle dot, 24-hour in both languages', () => {
    expect(formatDateTime(ymd(2026, 12, 18), { hour: 20, minute: 0 }, 'en')).toBe('Fri, 18 Dec 2026 · 20:00');
    expect(formatDateTime(ymd(2026, 12, 18), { hour: 8, minute: 5 }, 'id')).toBe('Jum, 18 Des 2026 · 08:05');
  });

  it.each([
    [ymd(2026, 11, 14), ymd(2026, 12, 13), 'en', '14 Nov – 13 Dec 2026'],
    [ymd(2026, 11, 14), ymd(2026, 12, 13), 'id', '14 Nov – 13 Des 2026'],
    [ymd(2026, 12, 7), ymd(2026, 12, 13), 'id', '7 – 13 Des 2026'],
    [ymd(2026, 12, 20), ymd(2027, 1, 5), 'en', '20 Dec 2026 – 5 Jan 2027'],
    [ymd(2026, 12, 18), ymd(2026, 12, 18), 'en', '18 Dec 2026'],
    [ymd(2026, 12, 13), ymd(2026, 11, 14), 'en', '14 Nov – 13 Dec 2026'],
  ] as const)('formatRange %j – %j (%s)', (a, b, lang, want) => {
    expect(formatRange(a, b, lang)).toBe(want);
  });

  it('names months and the long form for screen readers', () => {
    expect(formatMonth(2026, 12, 'en')).toBe('December 2026');
    expect(formatMonth(2026, 12, 'id')).toBe('Desember 2026');
    expect(formatDateLong(ymd(2026, 12, 13), 'id')).toBe('Minggu, 13 Desember 2026');
    expect(typedExample(ymd(2026, 6, 30))).toBe('30/6/26');
  });
});

describe('time', () => {
  it('reads and writes HH:mm', () => {
    expect(formatHm({ hour: 7, minute: 5 })).toBe('07:05');
    expect(parseHm('20:00')).toEqual({ hour: 20, minute: 0 });
    expect(parseHm('20:00:30')).toEqual({ hour: 20, minute: 0 });
    expect(parseHm('24:00')).toBeNull();
    expect(parseHm(null)).toBeNull();
  });

  it('steps the minutes by 5 by default, or 1, 15, 30', () => {
    expect(minuteOptions(10, 5)).toHaveLength(12);
    expect(minuteOptions(10, 1)).toHaveLength(60);
    expect(minuteOptions(10, 15)).toEqual([0, 15, 30, 45]);
    expect(minuteOptions(10, 30)).toEqual([0, 30]);
  });

  it('keeps hours and minutes inside the limits', () => {
    const limits = { min: '08:30', max: '17:15' };
    expect(hourOptions(15, limits)).toEqual([8, 9, 10, 11, 12, 13, 14, 15, 16, 17]);
    expect(minuteOptions(8, 15, limits)).toEqual([30, 45]);
    expect(minuteOptions(17, 15, limits)).toEqual([0, 15]);
    expect(withHour({ hour: 12, minute: 0 }, 8, 15, limits)).toEqual({ hour: 8, minute: 30 });
    expect(withHour({ hour: 12, minute: 45 }, 17, 15, limits)).toEqual({ hour: 17, minute: 15 });
    expect(withHour(null, 10, 5)).toEqual({ hour: 10, minute: 0 });
  });
});

describe('limits', () => {
  const limits = {
    min: ymd(2026, 12, 1),
    max: ymd(2026, 12, 31),
    isDateUnavailable: (d: { day: number }) => d.day === 25,
  };

  it('blocks days outside min and max and the days the app blocks', () => {
    expect(dayProblem(ymd(2026, 12, 18), limits)).toBeNull();
    expect(dayProblem(ymd(2026, 11, 30), limits)).toEqual({ code: 'before', limit: limits.min });
    expect(dayProblem(ymd(2027, 1, 1), limits)).toEqual({ code: 'after', limit: limits.max });
    expect(dayProblem(ymd(2026, 12, 25), limits)).toEqual({ code: 'blocked', date: ymd(2026, 12, 25) });
  });

  it('checks times against the earliest and latest time', () => {
    expect(timeProblem({ hour: 7, minute: 0 }, { min: '08:00' })).toEqual({ code: 'timeBefore', limit: '08:00' });
    expect(timeProblem({ hour: 18, minute: 0 }, { max: '17:00' })).toEqual({ code: 'timeAfter', limit: '17:00' });
    expect(timeProblem({ hour: 12, minute: 0 }, { min: '08:00', max: '17:00' })).toBeNull();
  });

  it('takes holidays as days or ISO strings', () => {
    const set = holidaySet(['2026-12-25', ymd(2026, 12, 31)]);
    expect(isHoliday(ymd(2026, 12, 25), set)).toBe(true);
    expect(isHoliday(ymd(2026, 12, 31), set)).toBe(true);
    expect(isHoliday(ymd(2026, 12, 24), set)).toBe(false);
  });
});

describe('problemText', () => {
  const dicts = { en, id };
  const textIn = (lang: Lang) => (name: PickerTexts, vars?: Record<string, string | number>) =>
    fill(dicts[lang][pickerTexts[name]], vars);

  it.each([
    [{ code: 'day', year: 2026, month: 6, max: 30 } as const, 'June only has 30 days', 'Juni hanya sampai tanggal 30'],
    [{ code: 'month', month: 13 } as const, 'There is no month 13', 'Tidak ada bulan 13'],
    [
      { code: 'blocked', date: ymd(2026, 12, 25) } as const,
      '25 Dec 2026 cannot be chosen',
      '25 Des 2026 tidak bisa dipilih',
    ],
    [
      { code: 'before', limit: ymd(2026, 12, 13) } as const,
      'Choose 13 Dec 2026 or later',
      'Pilih 13 Des 2026 atau sesudahnya',
    ],
    [{ code: 'timeAfter', limit: '17:00' } as const, 'Choose 17:00 or earlier', 'Pilih 17:00 atau sebelumnya'],
    [{ code: 'format' } as const, 'Type a date like 18/12/26', 'Ketik tanggal seperti 18/12/26'],
  ])('%j', (problem, wantEn, wantId) => {
    expect(problemText(problem, 'date', 'en', textIn('en'))).toBe(wantEn);
    expect(problemText(problem, 'date', 'id', textIn('id'))).toBe(wantId);
  });

  it('gives the hint of the kind of field', () => {
    expect(problemText({ code: 'format' }, 'range', 'en', textIn('en'))).toBe('Type a period like 1/12-13/12');
    expect(problemText({ code: 'minute', minute: 7 }, 'time', 'en', textIn('en'))).toContain('minute 07');
  });
});

describe('presets', () => {
  const range = (id: string) => defaultRangePresets.find((p) => p.id === id)?.range?.(today);

  it('works out each quick choice from today', () => {
    expect(range('today')).toEqual([today, today]);
    expect(range('yesterday')).toEqual([ymd(2026, 12, 12), ymd(2026, 12, 12)]);
    expect(range('last7')).toEqual([ymd(2026, 12, 7), today]);
    expect(range('last30')).toEqual([ymd(2026, 11, 14), today]);
    expect(range('thisMonth')).toEqual([ymd(2026, 12, 1), today]);
    expect(range('lastMonth')).toEqual([ymd(2026, 11, 1), ymd(2026, 11, 30)]);
    expect(range('thisYear')).toEqual([ymd(2026, 1, 1), today]);
    expect(range('custom')).toBeUndefined();
    expect(defaultRangePresets.map((p) => p.id)).toEqual([
      'today',
      'yesterday',
      'last7',
      'last30',
      'thisMonth',
      'lastMonth',
      'thisYear',
      'custom',
    ]);
  });
});

describe('values', () => {
  it('turns a day into Chakra’s DateValue and back', () => {
    const v = toDateValue(ymd(2026, 12, 18));
    expect(v.toString()).toBe('2026-12-18');
    expect([v.year, v.month, v.day]).toEqual([2026, 12, 18]);
  });

  it('gives a moment in the user’s time zone with its offset', () => {
    const d = toLocalDate(ymd(2026, 12, 18), { hour: 20, minute: 0 });
    expect(fromLocalDate(d)).toEqual({ date: ymd(2026, 12, 18), time: { hour: 20, minute: 0 } });
    expect(isoDateTime(d)).toMatch(/^2026-12-18T20:00:00[+-]\d{2}:\d{2}$/);
    expect(new Date(isoDateTime(d)).getTime()).toBe(d.getTime());
  });
});
