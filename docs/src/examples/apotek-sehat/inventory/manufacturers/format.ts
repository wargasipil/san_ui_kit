import { formatShortDate, type Lang, type Ymd } from '@wargasipil/san-ui-kit';

// How the pages show money, counts and dates.

// rupiah is "Rp 1.200" in both languages (the shop's own currency format).
export function rupiah(n: number): string {
  return `Rp ${Math.round(n).toLocaleString('id-ID')}`;
}

export function number(n: number, lang: Lang): string {
  return n.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US');
}

export const dateText = (d: Ymd, lang: Lang) => formatShortDate(d, lang);
