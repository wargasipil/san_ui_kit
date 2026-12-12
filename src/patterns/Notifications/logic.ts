import type { NotificationItem } from './types';

// The pure logic of the notification parts (tested in Notifications.test.ts).

// unreadIds lists the ids of the unread items, in order.
export function unreadIds(items: readonly NotificationItem[]): string[] {
  return items.filter((i) => i.unread).map((i) => i.id);
}

// toDate reads an item's date; undefined when missing or invalid.
export function toDate(value: NotificationItem['date']): Date | undefined {
  if (value === undefined) return undefined;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

// dayNumber counts local calendar days, so two dates on the same local day
// get the same number whatever their time.
export function dayNumber(d: Date): number {
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
}

export type DayKind = 'today' | 'yesterday' | 'date' | 'none';

export interface DayGroup {
  // key is stable for React: the kind, or the day number of a date.
  key: string;
  kind: DayKind;
  // date is the group's day (for kind 'date').
  date?: Date;
  items: NotificationItem[];
}

// groupByDay puts items under Today, Yesterday and then one group per date,
// keeping the app's order inside each group and the order in which groups
// first appear. Items without a date form a group without a heading.
export function groupByDay(items: readonly NotificationItem[], now: Date): DayGroup[] {
  const today = dayNumber(now);
  const groups = new Map<string, DayGroup>();
  for (const item of items) {
    const d = toDate(item.date);
    let key: string;
    let kind: DayKind;
    if (!d) [key, kind] = ['none', 'none'];
    else if (dayNumber(d) === today) [key, kind] = ['today', 'today'];
    else if (dayNumber(d) === today - 1) [key, kind] = ['yesterday', 'yesterday'];
    else [key, kind] = [`day-${dayNumber(d)}`, 'date'];
    let g = groups.get(key);
    if (!g) {
      g = { key, kind, date: kind === 'date' ? d : undefined, items: [] };
      groups.set(key, g);
    }
    g.items.push(item);
  }
  return [...groups.values()];
}

// clockTime is a 24-hour "21:04".
export function clockTime(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// timeText is the time an item shows: its own `time`, else the clock time of
// its date.
export function timeText(item: NotificationItem): string | undefined {
  if (item.time) return item.time;
  const d = toDate(item.date);
  return d ? clockTime(d) : undefined;
}

// metaText joins the item's detail, source and time with " · ".
export function metaText(item: NotificationItem): string {
  return [item.detail, item.source, timeText(item)].filter(Boolean).join(' · ');
}

// dateHeading names an older day in the language: "Monday, 7 December", with
// the year when it is not this year.
export function dateHeading(d: Date, lang: string, now: Date): string {
  const locale = lang === 'id' ? 'id-ID' : 'en-GB';
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  }).format(d);
}

// filterItems keeps the unread items for the Unread tab.
export function filterItems(items: readonly NotificationItem[], filter: 'all' | 'unread'): NotificationItem[] {
  return filter === 'unread' ? items.filter((i) => i.unread) : [...items];
}
