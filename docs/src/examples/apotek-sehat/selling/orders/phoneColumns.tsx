import { chakra } from '@chakra-ui/react';
import { type Column, type I18n, StatusBadge } from '@wargasipil/san-ui-kit';
import { type Sale, saleTotal } from '../../shared/selling/sales';
import { money, statusText, statusTone } from '../../shared/selling/words';
import { buyerOf, itemsPayText, whenText } from './cardText';
import type { OrdersKey } from './messages';
import { RowActions } from './parts/RowActions';
import type { SaleActions } from './parts/RowMenu';

export type OrdPhoneColumn = 'customer' | 'total' | 'no' | 'line' | 'status' | 'actions';

// phoneColumnsOf gives a sale's card on phones (the accepted mockup): the
// customer ("Walk-in" without one) with the total at the end of the line;
// under it the number, time and cashier, then the items and the payment;
// on the right the status and, on finished sales, the fast button Receipt.
// The "..." stays on the sale's page. The number sorts (hidden column).
export function phoneColumnsOf(texts: Pick<I18n<OrdersKey>, 't' | 'lang'>, actions: SaleActions): Column<Sale, OrdPhoneColumn>[] {
  const { t, lang } = texts;
  return [
    { key: 'customer', header: t('ord.col.customer'), value: (s) => buyerOf(t, s), card: 'title' },
    { key: 'total', header: t('ord.col.total'), value: (s) => saleTotal(s), cell: (s) => money(saleTotal(s), lang), card: 'value' },
    { key: 'no', header: t('ord.col.no'), value: (s) => s.no, descFirst: true, card: 'hidden' },
    {
      key: 'line',
      header: '',
      sortable: false,
      cell: (s) => (
        <chakra.span display="inline-flex" flexDirection="column" gap="0.5" color="ink.muted">
          <chakra.span>
            <chakra.span fontFamily="mono" color="ink">
              {s.no}
            </chakra.span>
            {` · ${whenText(texts, s)}`}
          </chakra.span>
          <chakra.span>{itemsPayText(t, s)}</chakra.span>
        </chakra.span>
      ),
      card: 'meta',
    },
    {
      key: 'status',
      header: t('ord.col.status'),
      value: (s) => statusText(t, s.status),
      cell: (s) => <StatusBadge status={statusTone(s.status)} label={statusText(t, s.status)} size="sm" />,
      card: 'badge',
    },
    {
      key: 'actions',
      header: '',
      sortable: false,
      cell: (s) => (s.status === 'done' ? <RowActions s={s} actions={actions} menu={false} /> : null),
      card: 'badge',
    },
  ];
}
