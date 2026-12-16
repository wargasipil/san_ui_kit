import { formatMonth, formatMoney, type I18n } from '@wargasipil/san-ui-kit';
import type { Account, Txn } from './data';
import type { LastActivity } from './ledger';
import { maskNumber } from './ledger';
import type { CashKey } from './messages';

// How the pages word accounts and movements, in the user's language.

type T = I18n<CashKey>;
// ById finds an account by its id (the other side of a transfer).
type ById = (id: string) => Account | undefined;

export interface Wording {
  // main is the movement's description; sub the small line under it (the
  // other account, the supplier, the number of payments).
  main: string;
  sub?: string;
}

// describe words one movement of `account`. byId finds the other account of
// a transfer or settlement.
export function describe(txn: Txn, account: Account, byId: ById, { t, lang }: Pick<T, 't' | 'lang'>): Wording {
  const other = txn.other ? byId(txn.other) : undefined;
  const otherName = other?.name ?? '';
  const count = txn.count ? t('cash.tx.count', { n: txn.count }) : undefined;
  switch (txn.kind) {
    case 'sales':
      return { main: t(account.type === 'cash' ? 'cash.tx.sales' : 'cash.tx.payments'), sub: count };
    case 'settlement':
      return txn.amount >= 0
        ? { main: t('cash.tx.settlementIn', { name: otherName }), sub: otherName }
        : { main: t('cash.tx.settlementOut', { name: otherName }) };
    case 'transferIn':
      if (account.type === 'bank' && other?.type === 'cash') return { main: t('cash.tx.deposit'), sub: txn.note ?? otherName };
      return { main: t('cash.tx.transferIn', { name: otherName }), sub: txn.note };
    case 'transferOut':
      if (account.type === 'cash' && other?.type === 'bank') return { main: t('cash.tx.toBank'), sub: txn.note ?? otherName };
      return { main: t('cash.tx.transferOut', { name: otherName }), sub: txn.note };
    case 'transferFee':
      return { main: t('cash.tx.transferFee'), sub: otherName };
    case 'purchase':
      return { main: t('cash.tx.purchase', { ref: txn.ref ?? '' }), sub: txn.party };
    case 'bankFee':
      return { main: t('cash.tx.bankFee') };
    case 'salary': {
      const [y, m] = (txn.ref ?? '').split('-').map(Number);
      return { main: t('cash.tx.salary', { month: y && m ? formatMonth(y, m, lang) : '' }) };
    }
    case 'record': {
      const category = txn.category ? t(`cash.cat.${txn.category}` as CashKey) : '';
      return txn.note ? { main: txn.note, sub: category } : { main: category };
    }
    case 'adjust':
      return { main: t('cash.tx.adjust'), sub: txn.note };
  }
}

// subLine is the small line under an account's name: the masked number and
// the holder, where the cash is kept, or where a wallet pays its takings.
export function subLine(a: Account, byId: ById, { t }: Pick<T, 't'>): string {
  if (a.type === 'cash') return t(a.place === 'safe' ? 'cash.place.safe' : 'cash.place.shop');
  if (a.settlesTo) return t('cash.settlesTo', { name: byId(a.settlesTo)?.name ?? '' });
  return [a.number ? maskNumber(a.number) : '', a.holder ? t('cash.holder', { holder: a.holder }) : ''].filter(Boolean).join(' · ');
}

// agoText says when: today, yesterday, "3 days ago".
export function agoText(days: number, { t }: Pick<T, 't'>): string {
  if (days <= 0) return t('cash.ago.today');
  if (days === 1) return t('cash.ago.yesterday');
  return t('cash.ago.days', { n: days });
}

// lastLine is the list's "Last" column: today's net amount (or, for a
// wallet, today's number of payments), else the last movement and when.
export function lastLine(
  last: LastActivity,
  a: Account,
  todays: readonly Txn[],
  byId: ById,
  i18n: Pick<T, 't' | 'lang'>,
): string {
  const { t, lang } = i18n;
  if (last.kind === 'none') return t('cash.last.none');
  if (last.kind === 'today') {
    if (a.type === 'wallet') return t('cash.last.payments', { n: todays.reduce((n, x) => n + (x.count ?? 1), 0) });
    return t('cash.last.today', { amount: formatMoney(last.net, lang, { sign: true }) });
  }
  return t('cash.last.earlier', { what: describe(last.txn, a, byId, i18n).main, when: agoText(last.daysAgo, i18n) });
}
