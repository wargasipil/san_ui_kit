import { formatShortDate, type Lang, type Ymd } from '@wargasipil/san-ui-kit';

// How the page shows money, dates and how soon a batch expires.

// rupiah is "Rp 1.200" in both languages (the shop's own currency format).
export function rupiah(n: number): string {
  return `Rp ${Math.round(n).toLocaleString('id-ID')}`;
}

export function number(n: number, lang: Lang): string {
  return n.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US');
}

export const dateText = (d: Ymd, lang: Lang) => formatShortDate(d, lang);

// ymdKey sorts days: 20261218.
export const ymdKey = (d: Ymd) => d.year * 10000 + d.month * 100 + d.day;

// daysLeft counts the days from today to d (0 = today, below 0 = past).
export function daysLeft(today: Ymd, d: Ymd): number {
  const utc = (x: Ymd) => Date.UTC(x.year, x.month - 1, x.day);
  return Math.round((utc(d) - utc(today)) / 86_400_000);
}

// ExpiryLevel: 'urgent' under a month (or expired), 'soon' under three
// months, null after that (guidelines section 5, "Detail pages", rule 6).
export type ExpiryLevel = 'urgent' | 'soon';

export function expiryLevel(days: number): ExpiryLevel | null {
  if (days < 30) return 'urgent';
  if (days < 90) return 'soon';
  return null;
}
