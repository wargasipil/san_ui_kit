import { chakra } from '@chakra-ui/react';
import type { Column, I18n } from '@wargasipil/san-ui-kit';
import type { Warehouse } from './data';
import { millions, number } from './format';
import type { WhKey } from './messages';
import { AttentionCell } from './parts/AttentionCell';
import { RowActions } from './parts/RowActions';
import { RowMenu, type WarehouseActions } from './parts/RowMenu';
import { WarehouseName } from './parts/WarehouseName';
import type { WarehouseCounts } from './stock';

// WarehouseRow is one row of the list: the warehouse and its counts.
export interface WarehouseRow {
  w: Warehouse;
  counts: WarehouseCounts;
}

export type WhColumn = 'name' | 'kinds' | 'value' | 'attention' | 'actions';

interface ColumnsOptions extends Pick<I18n<WhKey>, 't' | 'lang'> {
  actions: WarehouseActions;
  // phone: the cards' layout, one card per warehouse.
  phone: boolean;
}

// lineOf is the line under a warehouse's name: its type and address.
export const lineOf = (t: I18n<WhKey>['t'], w: Warehouse) => [t(`wh.kind.${w.kind}`), w.address].filter(Boolean).join(' · ');

// columnsOf gives the list's columns (guidelines section 6, rule 1): the
// warehouse with its type and address leads, then the medicines, the stock
// value and what needs attention; the row ends with the fast button Move
// stock and the "...". On phones a card shows the name, its line, the count
// and value, the attention badge and the "..." (Move stock inside it).
export function columnsOf({ t, lang, actions, phone }: ColumnsOptions): Column<WarehouseRow, WhColumn>[] {
  const i18n = { t, lang };
  const name: Column<WarehouseRow, WhColumn> = {
    key: 'name',
    header: t('wh.col.name'),
    value: (r) => r.w.name,
    cell: (r) => <WarehouseName w={r.w} lines={[lineOf(t, r.w)]} />,
    card: 'title',
  };
  const attention: Column<WarehouseRow, WhColumn> = {
    key: 'attention',
    header: t('wh.col.attention'),
    value: (r) => r.counts.attention,
    cell: (r) => <AttentionCell attention={r.counts.attention} />,
    descFirst: true,
  };
  if (phone) {
    return [
      {
        ...name,
        cell: (r) => (
          <WarehouseName
            w={r.w}
            lines={[
              lineOf(t, r.w),
              `${t('wh.kindsCount', { n: number(r.counts.kinds, lang) })} · ${millions(i18n, r.counts.value)}`,
            ]}
          />
        ),
      },
      { ...attention, card: 'meta' },
      {
        key: 'actions',
        header: '',
        cell: (r) => <RowMenu w={r.w} actions={actions} withMove />,
        sortable: false,
        card: 'badge',
      },
    ];
  }
  return [
    name,
    {
      key: 'kinds',
      header: t('wh.col.kinds'),
      value: (r) => r.counts.kinds,
      cell: (r) => number(r.counts.kinds, lang),
      numeric: true,
    },
    {
      key: 'value',
      header: t('wh.col.value'),
      value: (r) => r.counts.value,
      cell: (r) => <chakra.span fontWeight="semibold">{millions(i18n, r.counts.value)}</chakra.span>,
      numeric: true,
    },
    attention,
    {
      key: 'actions',
      header: '',
      cell: (r) => <RowActions w={r.w} actions={actions} />,
      sortable: false,
      width: '12rem',
    },
  ];
}
