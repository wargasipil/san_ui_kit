import { chakra, HStack, Stack } from '@chakra-ui/react';
import type { Column } from '@wargasipil/san-ui-kit';
import { type BatchRow } from './batches';
import { medicineOf } from './data';
import { dateText, qtyText, warehouseName, type Words } from './format';
import { type BatchActions, DisposeButton, RowActions } from './parts/BatchActions';
import { ExpiryBadge } from './parts/ExpiryBadge';

export type BatColumn = 'no' | 'medicine' | 'warehouse' | 'qty' | 'expiry' | 'dispose' | 'actions';

interface Options extends Words {
  actions: BatchActions;
  phone: boolean;
}

const dayValue = (r: BatchRow) => r.expiry.year * 10000 + r.expiry.month * 100 + r.expiry.day;

// batchColumns gives the Batches table (guidelines section 6, rule 1): the
// batch number, the medicine, the warehouse, what is left and the expiry
// with its badge; expired batches end with the fast Dispose of, every row
// with "...". A phone card shows the medicine with the batch, warehouse and
// date under it, the badge top right, what is left under it and Dispose of
// as a full-width button.
export function batchColumns(o: Options): Column<BatchRow, BatColumn>[] {
  const { t, lang, actions } = o;
  const qty: Column<BatchRow, BatColumn> = {
    key: 'qty',
    header: t('stk.col.left'),
    value: (r) => r.qty,
    cell: (r) => qtyText(o, r.qty, r.sku),
    numeric: true,
    card: 'badge',
  };
  if (o.phone) {
    return [
      {
        key: 'medicine',
        header: t('stk.col.medicine'),
        value: (r) => medicineOf(r.sku).name,
        cell: (r) => (
          <Stack as="span" gap="0">
            <chakra.span>{medicineOf(r.sku).name}</chakra.span>
            <chakra.span textStyle="xs" color="ink.muted" fontWeight="normal">
              <chakra.span fontFamily="mono">{r.no}</chakra.span> · {warehouseName(r.warehouse)}
            </chakra.span>
            <chakra.span textStyle="xs" color="ink.muted" fontWeight="normal">
              {t('stk.bat.expiresOn', { date: dateText(r.expiry, lang) })}
            </chakra.span>
          </Stack>
        ),
        card: 'title',
      },
      {
        key: 'expiry',
        header: t('stk.col.expiry'),
        value: dayValue,
        cell: (r) => <ExpiryBadge expiry={r.expiry} />,
        card: 'value',
      },
      qty,
      {
        key: 'dispose',
        header: '',
        sortable: false,
        cell: (r) => <DisposeButton r={r} actions={actions} full />,
        card: 'action',
      },
    ];
  }
  return [
    {
      key: 'no',
      header: t('stk.col.batch'),
      value: (r) => r.no,
      cell: (r) => <chakra.span fontFamily="mono">{r.no}</chakra.span>,
      width: '8rem',
    },
    { key: 'medicine', header: t('stk.col.medicine'), value: (r) => medicineOf(r.sku).name, card: 'title' },
    { key: 'warehouse', header: t('stk.col.warehouse'), value: (r) => warehouseName(r.warehouse) },
    qty,
    {
      key: 'expiry',
      header: t('stk.col.expiry'),
      value: dayValue,
      cell: (r) => (
        <HStack as="span" gap="2">
          <span>{dateText(r.expiry, lang)}</span>
          <ExpiryBadge expiry={r.expiry} />
        </HStack>
      ),
    },
    { key: 'actions', header: '', sortable: false, cell: (r) => <RowActions r={r} actions={actions} />, width: '10rem' },
  ];
}
