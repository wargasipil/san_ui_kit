import { chakra, Stack } from '@chakra-ui/react';
import { isoDate } from '@wargasipil/san-ui-kit';
import { dayMonth } from './period';
import { money, number, percent, shortMoney, type Words } from './format';
import { type UserKey, type UserRow, userValue } from './rows';
import type { AnaColumn } from './view';

// userColumns gives the Users table: the cashier, the transactions, the
// sales (bold), the items, the average transaction, the profit and the last
// sale (day and time). A phone card shows the cashier with the transactions
// and items under them, and the sales with the profit at the end.
export function userColumns(w: Words & { phone: boolean }): AnaColumn<UserRow, UserKey>[] {
  const { t, lang, phone } = w;
  const v = (key: UserKey) => (r: UserRow) => userValue(r, key);
  const margin = (r: UserRow) => (r.sales === 0 ? 0 : r.profit / r.sales);
  const last = (r: UserRow) => (r.last ? t('ana.lastAt', { date: dayMonth(r.last.date, lang), time: r.last.time }) : null);
  return [
    {
      key: 'name',
      header: t('ana.col.user'),
      value: v('name'),
      cell: (r) =>
        phone ? (
          <Stack as="span" gap="0">
            <chakra.span>{r.name}</chakra.span>
            <chakra.span textStyle="xs" color="ink.muted" fontWeight="normal">
              {t('ana.card.tx', { n: number(r.tx, lang), items: number(r.items, lang) })}
            </chakra.span>
          </Stack>
        ) : (
          r.name
        ),
      csv: (r) => r.name,
      card: 'title',
    },
    { key: 'tx', header: t('ana.col.tx'), value: v('tx'), numeric: true, cell: (r) => number(r.tx, lang), csv: (r) => r.tx, card: 'hidden' },
    {
      key: 'sales',
      header: t('ana.col.userSales'),
      value: v('sales'),
      numeric: true,
      cell: (r) =>
        phone ? (
          <Stack as="span" gap="0" align="flex-end">
            <chakra.span>{shortMoney(w, r.sales)}</chakra.span>
            <chakra.span textStyle="xs" color="ink.muted" fontWeight="normal" whiteSpace="nowrap">
              {t('ana.card.profit', { money: shortMoney(w, r.profit), margin: percent(margin(r)) })}
            </chakra.span>
          </Stack>
        ) : (
          <chakra.span fontWeight="semibold">{money(r.sales, lang)}</chakra.span>
        ),
      csv: (r) => r.sales,
      card: 'value',
    },
    { key: 'items', header: t('ana.col.items'), value: v('items'), numeric: true, cell: (r) => number(r.items, lang), csv: (r) => r.items, card: 'hidden' },
    { key: 'avg', header: t('ana.col.avg'), value: v('avg'), numeric: true, cell: (r) => money(r.avg, lang), csv: (r) => r.avg, card: 'hidden' },
    { key: 'profit', header: t('ana.col.profit'), value: v('profit'), numeric: true, cell: (r) => money(r.profit, lang), csv: (r) => r.profit, card: 'hidden' },
    {
      key: 'last',
      header: t('ana.col.lastSale'),
      value: v('last'),
      cell: (r) => last(r) ?? t('ana.never'),
      csv: (r) => (r.last ? `${isoDate(r.last.date)} ${r.last.time}` : null),
      card: 'meta',
    },
  ];
}
