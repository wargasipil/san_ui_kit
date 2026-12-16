import { chakra, HStack } from '@chakra-ui/react';
import { type Column, type I18n, StatusBadge } from '@wargasipil/san-ui-kit';
import { medicineOf, type StockItem } from './data';
import { dateText, qtyText } from './format';
import type { WhKey } from './messages';
import { MedicineCell } from './parts/MedicineCell';
import { type BatchRow, expiryOf, stateOf, stockOf } from './stock';

// The columns of the Stock per medicine and Batches tabs (guidelines section
// 6, rule 1): every column sorts; a badge marks what needs action.

type Opts = Pick<I18n<WhKey>, 't' | 'lang'>;

export function stockColumns(i18n: Opts): Column<StockItem, 'medicine' | 'stock' | 'min'>[] {
  const { t } = i18n;
  return [
    {
      key: 'medicine',
      header: t('wh.col.medicine'),
      value: (r) => medicineOf(r.sku).name,
      cell: (r) => <MedicineCell sku={r.sku} />,
      card: 'title',
    },
    {
      key: 'stock',
      header: t('wh.col.stock'),
      value: (r) => stockOf(r),
      numeric: true,
      // Ascending first: the emptiest medicines come up when sorting.
      descFirst: false,
      cell: (r) => {
        const s = stateOf(r);
        return (
          <HStack as="span" gap="2" justify="flex-end">
            <span>{qtyText(i18n, stockOf(r), r.sku)}</span>
            {s === 'low' && <StatusBadge status="warning" size="sm" label={t('wh.low')} />}
            {s === 'out' && <StatusBadge status="failed" size="sm" label={t('wh.out')} />}
          </HStack>
        );
      },
      card: 'badge',
    },
    { key: 'min', header: t('wh.col.min'), value: (r) => r.min, cell: (r) => qtyText(i18n, r.min, r.sku), numeric: true },
  ];
}

export function batchColumns(i18n: Opts): Column<BatchRow, 'no' | 'medicine' | 'expiry' | 'qty'>[] {
  const { t, lang } = i18n;
  return [
    {
      key: 'no',
      header: t('wh.col.batch'),
      value: (r) => r.no,
      cell: (r) => <chakra.span fontFamily="mono">{r.no}</chakra.span>,
    },
    {
      key: 'medicine',
      header: t('wh.col.medicine'),
      value: (r) => medicineOf(r.sku).name,
      cell: (r) => <MedicineCell sku={r.sku} />,
      card: 'title',
    },
    {
      key: 'expiry',
      header: t('wh.col.expiry'),
      value: (r) => r.expiry.year * 10000 + r.expiry.month * 100 + r.expiry.day,
      cell: (r) => {
        const e = expiryOf(r.expiry);
        return (
          <HStack as="span" gap="2">
            <span>{dateText(r.expiry, lang)}</span>
            {e === 'expired' && <StatusBadge status="failed" size="sm" label={t('wh.exp.expired')} />}
            {e === 'month' && <StatusBadge status="failed" size="sm" label={t('wh.exp.month')} />}
            {e === 'soon' && <StatusBadge status="warning" size="sm" label={t('wh.exp.soon')} />}
          </HStack>
        );
      },
      card: 'badge',
    },
    { key: 'qty', header: t('wh.col.qty'), value: (r) => r.qty, cell: (r) => qtyText(i18n, r.qty, r.sku), numeric: true },
  ];
}
