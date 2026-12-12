import { describe, expect, it } from 'vitest';
import { ymd } from './calendar';
import { parseDateText, parseDateTimeText, parseRangeText, parseTimeText } from './parse';

// today is Sunday 13 December 2026 in every test.
const today = ymd(2026, 12, 13);
const ok = <T>(value: T, thisYear = false) => ({ ok: true, value, thisYear });

describe('parseDateText', () => {
  it.each([
    ['30/6/26', ymd(2026, 6, 30)],
    ['18-12-26', ymd(2026, 12, 18)],
    ['18.12.2026', ymd(2026, 12, 18)],
    ['181226', ymd(2026, 12, 18)],
    ['18122026', ymd(2026, 12, 18)],
    ['1/1/30', ymd(2030, 1, 1)],
    ['01/02/2027', ymd(2027, 2, 1)],
    ['29/2/28', ymd(2028, 2, 29)], // a leap year
    ['  5/7/26  ', ymd(2026, 7, 5)],
    ['18/12-26', ymd(2026, 12, 18)], // mixed separators still read
  ])('%j is %j', (text, want) => {
    expect(parseDateText(text, today)).toEqual(ok(want));
  });

  it.each([
    ['18/12', ymd(2026, 12, 18)],
    ['1812', ymd(2026, 12, 18)],
    ['3.1', ymd(2026, 1, 3)],
  ])('%j without a year is this year', (text, want) => {
    expect(parseDateText(text, today)).toEqual(ok(want, true));
  });

  it('reads back the display forms', () => {
    expect(parseDateText('Fri, 18 Dec 2026', today)).toEqual(ok(ymd(2026, 12, 18)));
    expect(parseDateText('Jum, 18 Des 2026', today)).toEqual(ok(ymd(2026, 12, 18)));
    expect(parseDateText('18 Agustus 2027', today)).toEqual(ok(ymd(2027, 8, 18)));
    expect(parseDateText('18 dec', today)).toEqual(ok(ymd(2026, 12, 18), true));
  });

  it('is null for empty text', () => {
    expect(parseDateText('', today)).toBeNull();
    expect(parseDateText('   ', today)).toBeNull();
  });

  it('says which day a month does not have', () => {
    const day = (year: number, month: number, max: number) => ({
      ok: false,
      problem: { code: 'day', year, month, max },
    });
    expect(parseDateText('31/6/26', today)).toEqual(day(2026, 6, 30));
    expect(parseDateText('29/2/27', today)).toEqual(day(2027, 2, 28));
    expect(parseDateText('0/5', today)).toEqual({ ok: false, problem: { code: 'day', year: 2026, month: 5, max: 31 } });
  });

  it('says when a month does not exist', () => {
    expect(parseDateText('12/13/26', today)).toEqual({ ok: false, problem: { code: 'month', month: 13 } });
    expect(parseDateText('120026', today)).toEqual({ ok: false, problem: { code: 'month', month: 0 } });
  });

  it.each(['abc', '18', '123', '12345', '1/2/3', '1/2/202', '18/12/26/1', '18 Foo 2026', '1234567'])(
    '%j is not readable',
    (text) => {
      expect(parseDateText(text, today)).toEqual({ ok: false, problem: { code: 'format' } });
    },
  );
});

describe('parseTimeText', () => {
  it.each([
    ['2010', { hour: 20, minute: 10 }],
    ['20.10', { hour: 20, minute: 10 }],
    ['20:10', { hour: 20, minute: 10 }],
    ['20', { hour: 20, minute: 0 }],
    ['9', { hour: 9, minute: 0 }],
    ['905', { hour: 9, minute: 5 }],
    ['0000', { hour: 0, minute: 0 }],
    ['23:59', { hour: 23, minute: 59 }],
    [' 7:05 ', { hour: 7, minute: 5 }],
  ])('%j is %j', (text, want) => {
    expect(parseTimeText(text)).toEqual(ok(want));
  });

  it('says what is out of range', () => {
    expect(parseTimeText('2410')).toEqual({ ok: false, problem: { code: 'hour', hour: 24 } });
    expect(parseTimeText('20:61')).toEqual({ ok: false, problem: { code: 'minute', minute: 61 } });
  });

  it.each(['abc', '20:1', '12345', '20-10', '8 pm'])('%j is not readable', (text) => {
    expect(parseTimeText(text)).toEqual({ ok: false, problem: { code: 'format' } });
  });

  it('is null for empty text', () => expect(parseTimeText('')).toBeNull());
});

describe('parseDateTimeText', () => {
  const v = (d: ReturnType<typeof ymd>, hour: number, minute: number) => ({ date: d, time: { hour, minute } });

  it.each([
    ['18/12 2010', v(ymd(2026, 12, 18), 20, 10), true],
    ['18/12/26 20.10', v(ymd(2026, 12, 18), 20, 10), false],
    ['181226 0905', v(ymd(2026, 12, 18), 9, 5), false],
    ['18-12-26, 7:30', v(ymd(2026, 12, 18), 7, 30), false],
    ['Fri, 18 Dec 2026 · 20:00', v(ymd(2026, 12, 18), 20, 0), false],
    ['Jum, 18 Des 2026 · 20:00', v(ymd(2026, 12, 18), 20, 0), false],
  ])('%j', (text, want, thisYear) => {
    expect(parseDateTimeText(text, today)).toEqual(ok(want, thisYear));
  });

  it('a day alone keeps the time the field has, else asks for one', () => {
    expect(parseDateTimeText('18/12/26', today, { hour: 8, minute: 0 })).toEqual(ok(v(ymd(2026, 12, 18), 8, 0)));
    expect(parseDateTimeText('18/12/26', today)).toEqual({ ok: false, problem: { code: 'needTime' } });
    // A year typed as a display date is not taken for a time.
    expect(parseDateTimeText('18 Dec 2026', today)).toEqual({ ok: false, problem: { code: 'needTime' } });
  });

  it('passes on the problem of either part', () => {
    expect(parseDateTimeText('31/6 2000', today)).toEqual({
      ok: false,
      problem: { code: 'day', year: 2026, month: 6, max: 30 },
    });
    expect(parseDateTimeText('18/12 2510', today)).toEqual({ ok: false, problem: { code: 'hour', hour: 25 } });
    expect(parseDateTimeText('soon', today)).toEqual({ ok: false, problem: { code: 'format' } });
  });
});

describe('parseRangeText', () => {
  const r = (a: ReturnType<typeof ymd>, b: ReturnType<typeof ymd>, thisYear = false) => ok([a, b], thisYear);

  it.each([
    ['1/12-13/12', r(ymd(2026, 12, 1), ymd(2026, 12, 13), true)],
    ['1/12 - 13/12', r(ymd(2026, 12, 1), ymd(2026, 12, 13), true)],
    ['1/12/26-13/12/26', r(ymd(2026, 12, 1), ymd(2026, 12, 13))],
    ['1-12-13-12', r(ymd(2026, 12, 1), ymd(2026, 12, 13), true)],
    ['1-12-26-13-12-26', r(ymd(2026, 12, 1), ymd(2026, 12, 13))],
    ['1-12-13-12-26', r(ymd(2026, 12, 1), ymd(2026, 12, 13))],
    ['0112-1312', r(ymd(2026, 12, 1), ymd(2026, 12, 13), true)],
    ['1/12 to 13/12', r(ymd(2026, 12, 1), ymd(2026, 12, 13), true)],
    ['1/12 s.d. 13/12', r(ymd(2026, 12, 1), ymd(2026, 12, 13), true)],
    ['1/12 sampai 13/12', r(ymd(2026, 12, 1), ymd(2026, 12, 13), true)],
    ['14 Nov – 13 Dec 2026', r(ymd(2026, 11, 14), ymd(2026, 12, 13))],
    ['7 – 13 Des 2026', r(ymd(2026, 12, 7), ymd(2026, 12, 13))],
    ['20 Dec 2026 – 5 Jan 2027', r(ymd(2026, 12, 20), ymd(2027, 1, 5))],
    ['18/12', r(ymd(2026, 12, 18), ymd(2026, 12, 18), true)],
    ['18-12-26', r(ymd(2026, 12, 18), ymd(2026, 12, 18))],
  ])('%j', (text, want) => {
    expect(parseRangeText(text, today)).toEqual(want);
  });

  it('swaps an end typed before the start', () => {
    expect(parseRangeText('13/12-1/12', today)).toEqual(r(ymd(2026, 12, 1), ymd(2026, 12, 13), true));
  });

  it('a start without a year takes the end year, or the year before', () => {
    expect(parseRangeText('1/12-13/12/27', today)).toEqual(r(ymd(2027, 12, 1), ymd(2027, 12, 13)));
    expect(parseRangeText('20/12-5/1/27', today)).toEqual(r(ymd(2026, 12, 20), ymd(2027, 1, 5)));
  });

  it('passes on the problem of a side', () => {
    expect(parseRangeText('1/6-31/6', today)).toEqual({
      ok: false,
      problem: { code: 'day', year: 2026, month: 6, max: 30 },
    });
    expect(parseRangeText('later', today)).toEqual({ ok: false, problem: { code: 'format' } });
    expect(parseRangeText('', today)).toBeNull();
  });
});
