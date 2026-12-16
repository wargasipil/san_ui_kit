import { chakra } from '@chakra-ui/react';
import { type Column, formatMoney, type I18n } from '@wargasipil/san-ui-kit';
import type { Account } from './data';
import type { CashKey } from './messages';
import { type AccountActions, AccountMenu } from './parts/AccountMenu';
import { AccountName } from './parts/AccountName';
import { RowActions } from './parts/RowActions';

// AccountRow is one account with what the list shows of it, worked out once.
export interface AccountRow {
  account: Account;
  balance: number;
  // sub is the line under the name; last the "Last" column.
  sub: string;
  last: string;
}

export type AccountColumn = 'name' | 'last' | 'balance' | 'actions';

interface ColumnsOptions extends Pick<I18n<CashKey>, 't' | 'lang'> {
  actions: AccountActions;
  phone: boolean;
}

const balanceCell = (r: AccountRow, lang: I18n<CashKey>['lang']) => (
  <chakra.span fontWeight="semibold" color="ink" whiteSpace="nowrap">
    {formatMoney(r.balance, lang)}
  </chakra.span>
);

// columnsOf gives the accounts list's columns (guidelines section 6, rule 1):
// the icon and name with its number or place under it, the last activity,
// the balance (right, bold), then Move and the "...". On phones a card shows
// the name with both lines, the balance and the "..." (Move inside it).
export function columnsOf({ t, lang, actions, phone }: ColumnsOptions): Column<AccountRow, AccountColumn>[] {
  if (phone) {
    return [
      {
        key: 'name',
        header: t('cash.col.account'),
        value: (r) => r.account.name,
        cell: (r) => <AccountName account={r.account} lines={[r.sub, r.last]} />,
        card: 'title',
      },
      { key: 'balance', header: t('cash.col.balance'), value: (r) => r.balance, cell: (r) => balanceCell(r, lang), numeric: true, card: 'badge' },
      {
        key: 'actions',
        header: '',
        cell: (r) => <AccountMenu account={r.account} actions={actions} withMove />,
        sortable: false,
        card: 'badge',
      },
    ];
  }
  return [
    {
      key: 'name',
      header: t('cash.col.account'),
      value: (r) => r.account.name,
      cell: (r) => <AccountName account={r.account} lines={[r.sub]} />,
    },
    {
      key: 'last',
      header: t('cash.col.last'),
      value: (r) => r.last,
      cell: (r) => (
        <chakra.span textStyle="sm" color="ink.muted">
          {r.last}
        </chakra.span>
      ),
    },
    { key: 'balance', header: t('cash.col.balance'), value: (r) => r.balance, cell: (r) => balanceCell(r, lang), numeric: true },
    {
      key: 'actions',
      // The actions column has no heading (its buttons name themselves).
      header: '',
      cell: (r) => <RowActions account={r.account} actions={actions} />,
      sortable: false,
      width: '10rem',
    },
  ];
}
