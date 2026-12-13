import type { Column, I18n, Lang, Ymd } from '@wargasipil/san-ui-kit';
import { dateText, number, rupiah, ymdKey } from './format';
import type { ProductKey } from './messages';

// Column helpers the page's tables share. Every column sorts (guidelines
// section 6); numbers are right-aligned and sort largest first.

export type Ctx = Pick<I18n<ProductKey>, 't' | 'lang'>;

// dateColumn is a day, newest first on the first click, the card's title on phones.
export function dateColumn<R extends { date: Ymd }>({ t, lang }: Ctx): Column<R> {
  return {
    key: 'date',
    header: t('product.col.date'),
    value: (r) => ymdKey(r.date),
    cell: (r) => dateText(r.date, lang),
    descFirst: true,
    card: 'title',
  };
}

export const count = <R,>(key: string, header: string, pick: (r: R) => number, lang: Lang): Column<R> => ({
  key,
  header,
  value: pick,
  cell: (r) => number(pick(r), lang),
  numeric: true,
});

export const money = <R,>(key: string, header: string, pick: (r: R) => number): Column<R> => ({
  key,
  header,
  value: pick,
  cell: (r) => rupiah(pick(r)),
  numeric: true,
});
