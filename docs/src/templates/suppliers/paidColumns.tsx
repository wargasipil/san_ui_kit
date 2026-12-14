import { chakra } from '@chakra-ui/react';
import { type Column, formatMoney, type I18n } from '@wargasipil/san-ui-kit';
import { payAccounts, type SupPayment } from './data';
import type { SupKey } from './messages';
import { PoLink } from './parts/PoLink';
import { dateText } from './words';

// The columns of the payments under the bills (Bills & payments tab): the
// day, the PO it paid (a link to the PO), the account it came from and the
// amount (right).

export type PaidColumn = 'day' | 'po' | 'account' | 'amount';

const sortDay = (p: SupPayment) => p.day.year * 10_000 + p.day.month * 100 + p.day.day;
const accountName = (id: string) => payAccounts.find((a) => a.id === id)?.name ?? id;

export function paidColumns({ t, lang }: Pick<I18n<SupKey>, 't' | 'lang'>): Column<SupPayment, PaidColumn>[] {
  return [
    { key: 'day', header: t('sup.paid.col.day'), value: sortDay, cell: (p) => dateText(p.day, lang), card: 'meta' },
    { key: 'po', header: t('sup.paid.col.po'), value: (p) => p.po, cell: (p) => <PoLink no={p.po} />, card: 'title' },
    { key: 'account', header: t('sup.paid.col.account'), value: (p) => accountName(p.account), card: 'meta' },
    {
      key: 'amount',
      header: t('sup.paid.col.amount'),
      value: (p) => p.amount,
      cell: (p) => (
        <chakra.span fontWeight="semibold" whiteSpace="nowrap" fontVariantNumeric="tabular-nums">
          {formatMoney(p.amount, lang)}
        </chakra.span>
      ),
      numeric: true,
      card: 'value',
    },
  ];
}
