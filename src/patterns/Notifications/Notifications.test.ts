import { describe, expect, it } from 'vitest';
import {
  clockTime,
  dateHeading,
  dayNumber,
  filterItems,
  groupByDay,
  metaText,
  timeText,
  toDate,
  unreadIds,
} from './logic';
import type { NotificationItem } from './types';

const now = new Date(2026, 11, 13, 10, 30); // 13 December 2026, 10:30 local
const at = (d: number, h = 9, m = 0) => new Date(2026, 11, d, h, m);
const item = (id: string, extra: Partial<NotificationItem> = {}): NotificationItem => ({ id, title: id, ...extra });

describe('notifications logic', () => {
  it('lists unread ids in order', () => {
    expect(unreadIds([item('a', { unread: true }), item('b'), item('c', { unread: true })])).toEqual(['a', 'c']);
  });

  it('reads dates of every form and drops invalid ones', () => {
    expect(toDate(undefined)).toBeUndefined();
    expect(toDate('not a date')).toBeUndefined();
    expect(toDate(at(12).getTime())?.getDate()).toBe(12);
    expect(toDate(at(12).toISOString())?.getDate()).toBe(12);
  });

  it('counts calendar days, not 24-hour spans', () => {
    expect(dayNumber(at(13, 0, 1))).toBe(dayNumber(at(13, 23, 59)));
    expect(dayNumber(at(13, 0, 1)) - dayNumber(at(12, 23, 59))).toBe(1);
  });

  it('groups by Today, Yesterday, then dates, keeping the order', () => {
    const items = [
      item('t1', { date: at(13, 10) }),
      item('t2', { date: at(13, 0, 5) }),
      item('y1', { date: at(12, 23, 50) }),
      item('d1', { date: at(10) }),
      item('d2', { date: at(10, 7) }),
      item('d3', { date: at(2) }),
    ];
    const groups = groupByDay(items, now);
    expect(groups.map((g) => [g.kind, g.items.map((i) => i.id)])).toEqual([
      ['today', ['t1', 't2']],
      ['yesterday', ['y1']],
      ['date', ['d1', 'd2']],
      ['date', ['d3']],
    ]);
    expect(groups[2].date?.getDate()).toBe(10);
  });

  it('puts items without a date in a group without a heading', () => {
    const groups = groupByDay([item('x'), item('t', { date: at(13) })], now);
    expect(groups.map((g) => g.kind)).toEqual(['none', 'today']);
  });

  it('shows the given time, else the clock time of the date', () => {
    expect(clockTime(at(13, 9, 4))).toBe('09:04');
    expect(timeText(item('a', { time: '2 min', date: at(13) }))).toBe('2 min');
    expect(timeText(item('a', { date: at(12, 21, 4) }))).toBe('21:04');
    expect(timeText(item('a'))).toBeUndefined();
  });

  it('joins detail, source and time', () => {
    expect(metaText(item('a', { detail: 'Timeout after 60 s', source: 'Runs', time: '2 min' }))).toBe(
      'Timeout after 60 s · Runs · 2 min',
    );
    expect(metaText(item('a', { source: 'Runs' }))).toBe('Runs');
  });

  it('names older days in the language, with the year only when it differs', () => {
    expect(dateHeading(at(10), 'en', now)).toBe('Thursday 10 December');
    expect(dateHeading(at(10), 'id', now)).toBe('Kamis, 10 Desember');
    expect(dateHeading(new Date(2025, 11, 10), 'en', now)).toContain('2025');
  });

  it('keeps only unread items for the Unread tab', () => {
    const items = [item('a', { unread: true }), item('b')];
    expect(filterItems(items, 'unread').map((i) => i.id)).toEqual(['a']);
    expect(filterItems(items, 'all')).toHaveLength(2);
  });
});
