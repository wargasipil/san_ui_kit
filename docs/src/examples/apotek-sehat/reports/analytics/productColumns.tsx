import { chakra, HStack, Stack } from '@chakra-ui/react';
import { isoDate, StatusBadge } from '@wargasipil/san-ui-kit';
import { dayMonth } from './period';
import { money, number, percent, qtyText, shortMoney, type Words } from './format';
import { type ProductKey, type ProductRow, productValue } from './rows';
import type { AnaColumn } from './view';

// productColumns gives the Products table of the design: the medicine, the
// units sold, their value (bold), the profit and margin, the stock today
// with a badge when it needs action (amber "Running low", red "Expired") and
// the day it last sold. A phone card shows the medicine with the units sold
// under it, and the value with the profit and margin at the end.
export function productColumns(w: Words & { phone: boolean }): AnaColumn<ProductRow, ProductKey>[] {
  const { t, lang, phone } = w;
  const v = (key: ProductKey) => (r: ProductRow) => productValue(r, key);
  const profitLine = (r: ProductRow) => t('ana.card.profit', { money: shortMoney(w, r.profit), margin: percent(r.margin) });
  return [
    {
      key: 'name',
      header: t('ana.col.medicine'),
      value: v('name'),
      cell: (r) =>
        phone ? (
          <Stack as="span" gap="0">
            <chakra.span>{r.name}</chakra.span>
            <chakra.span textStyle="xs" color="ink.muted" fontWeight="normal">
              {t('ana.card.sold', { qty: qtyText(w, r.qty, r.unit) })}
            </chakra.span>
          </Stack>
        ) : (
          r.name
        ),
      csv: (r) => r.name,
      card: 'title',
    },
    { key: 'qty', header: t('ana.col.qty'), value: v('qty'), numeric: true, cell: (r) => qtyText(w, r.qty, r.unit), csv: (r) => r.qty, card: 'hidden' },
    {
      key: 'value',
      header: t('ana.col.value'),
      value: v('value'),
      numeric: true,
      cell: (r) =>
        phone ? (
          <Stack as="span" gap="0" align="flex-end">
            <chakra.span>{shortMoney(w, r.value)}</chakra.span>
            <chakra.span textStyle="xs" color="ink.muted" fontWeight="normal" whiteSpace="nowrap">
              {profitLine(r)}
            </chakra.span>
          </Stack>
        ) : (
          <chakra.span fontWeight="semibold">{money(r.value, lang)}</chakra.span>
        ),
      csv: (r) => r.value,
      card: 'value',
    },
    { key: 'profit', header: t('ana.col.profit'), value: v('profit'), numeric: true, cell: (r) => money(r.profit, lang), csv: (r) => r.profit, card: 'hidden' },
    { key: 'margin', header: t('ana.col.margin'), value: v('margin'), numeric: true, cell: (r) => percent(r.margin), csv: (r) => percent(r.margin), card: 'hidden' },
    {
      key: 'stock',
      header: t('ana.col.stock'),
      value: v('stock'),
      numeric: true,
      descFirst: false,
      cell: (r) => (
        <HStack as="span" gap="2" justify="flex-end">
          <chakra.span>{number(r.stock, lang)}</chakra.span>
          {r.state !== 'ok' && (
            <StatusBadge size="sm" status={r.state === 'low' ? 'warning' : 'failed'} label={t(`ana.state.${r.state}`)} />
          )}
        </HStack>
      ),
      csv: (r) => r.stock,
      card: 'hidden',
    },
    {
      key: 'last',
      header: t('ana.col.lastOrder'),
      value: v('last'),
      cell: (r) => (r.last ? dayMonth(r.last, lang) : '—'),
      csv: (r) => (r.last ? isoDate(r.last) : null),
      card: 'hidden',
    },
  ];
}
