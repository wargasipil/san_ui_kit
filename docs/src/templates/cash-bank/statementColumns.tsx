import { chakra, Stack } from '@chakra-ui/react';
import { type Column, dateNames, formatMoney, type I18n } from '@wargasipil/san-ui-kit';
import type { Txn } from './data';
import { dayOf, timeOf } from './ledger';
import type { CashKey } from './messages';
import { type TxnActions, TxnMenu } from './parts/TxnMenu';

// StatementRow is one movement as the statement shows it: worded, with the
// account's balance right after it.
export interface StatementRow {
  txn: Txn;
  balance: number;
  main: string;
  sub?: string;
  otherName?: string;
}

export type StatementColumn = 'time' | 'description' | 'amount' | 'balance' | 'actions';

interface Options extends Pick<I18n<CashKey>, 't' | 'lang'> {
  actions: TxnActions;
}

// whenText is "13 Dec 14:05".
export const whenText = (at: string, lang: I18n<CashKey>['lang']) => {
  const d = dayOf(at);
  return `${d.day} ${dateNames[lang].months[d.month - 1]} ${timeOf(at)}`;
};

// amountText is "+3.715.000" (green) or "−2.340.000" (red).
const amountCell = (r: StatementRow, lang: I18n<CashKey>['lang']) => (
  <chakra.span color={r.txn.amount >= 0 ? 'green.fg' : 'red.fg'} fontWeight="semibold" whiteSpace="nowrap">
    {formatMoney(r.txn.amount, lang, { sign: true, currency: '' })}
  </chakra.span>
);

// statementColumnsOf: time, the description with the other side under it,
// the amount (green in, red out), the running balance and the "...". On
// phones a card shows the description with the time, and the amount.
export function statementColumnsOf({ t, lang, actions }: Options): Column<StatementRow, StatementColumn>[] {
  return [
    {
      key: 'time',
      header: t('cash.col.time'),
      value: (r) => r.txn.at,
      cell: (r) => (
        <chakra.span fontFamily="mono" textStyle="xs" whiteSpace="nowrap">
          {whenText(r.txn.at, lang)}
        </chakra.span>
      ),
      card: 'meta',
      width: '8.5rem',
    },
    {
      key: 'description',
      header: t('cash.col.description'),
      value: (r) => r.main,
      cell: (r) => (
        <Stack as="span" gap="0" minW="0">
          <chakra.span color="ink">{r.main}</chakra.span>
          {r.sub && (
            <chakra.span textStyle="xs" color="ink.muted">
              {r.sub}
            </chakra.span>
          )}
        </Stack>
      ),
      card: 'title',
    },
    { key: 'amount', header: t('cash.col.amount'), value: (r) => r.txn.amount, cell: (r) => amountCell(r, lang), numeric: true, card: 'badge' },
    {
      key: 'balance',
      header: t('cash.col.balance'),
      value: (r) => r.balance,
      cell: (r) => formatMoney(r.balance, lang, { currency: '' }),
      numeric: true,
      card: 'hidden',
    },
    {
      key: 'actions',
      header: '',
      cell: (r) => <TxnMenu txn={r.txn} what={r.main} otherName={r.otherName} actions={actions} />,
      sortable: false,
      width: '3rem',
      card: 'badge',
    },
  ];
}
