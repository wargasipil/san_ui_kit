import { chakra, Stack } from '@chakra-ui/react';
import { type Column, formatMoney, type I18n, StatusBadge, type Ymd } from '@wargasipil/san-ui-kit';
import type { Prescription, Receipt } from './data';
import { dayDiff, isLate, leftOf, type Receivable } from './ledger';
import type { CustKey } from './messages';
import { type OweActions, OweEnd } from './parts/OweEnd';
import { dateText, timeText } from './words';

// The columns of a customer's Purchases, Prescriptions and Owed tabs
// (Detail pages rule 7). Every column sorts.

type Words = Pick<I18n<CustKey>, 't' | 'lang'>;
const sortDay = (d: Ymd) => d.year * 10_000 + d.month * 100 + d.day;

const mono = (text: string) => (
  <chakra.span fontFamily="mono" textStyle="sm" color="ink">
    {text}
  </chakra.span>
);

const money = (n: number, lang: Words['lang'], strong = false) => (
  <chakra.span whiteSpace="nowrap" fontVariantNumeric="tabular-nums" fontWeight={strong ? 'semibold' : undefined}>
    {formatMoney(n, lang)}
  </chakra.span>
);

export type BuyColumn = 'no' | 'at' | 'items' | 'total' | 'pay';

// purchaseColumns: the receipt number, its time, how many items, the total
// (right) and how it was paid (on credit in amber).
export function purchaseColumns({ t, lang }: Words): Column<Receipt, BuyColumn>[] {
  return [
    { key: 'no', header: t('cust.buy.col.no'), value: (r) => r.no, cell: (r) => mono(r.no), card: 'title' },
    { key: 'at', header: t('cust.buy.col.at'), value: (r) => r.at, cell: (r) => timeText(r.at, lang) },
    { key: 'items', header: t('cust.buy.col.items'), value: (r) => r.items.length, numeric: true },
    { key: 'total', header: t('cust.buy.col.total'), value: (r) => r.total, cell: (r) => money(r.total, lang, true), numeric: true, card: 'badge' },
    {
      key: 'pay',
      header: t('cust.buy.col.pay'),
      value: (r) => r.pay,
      cell: (r) => (
        <chakra.span color={r.pay === 'credit' ? 'orange.fg' : 'ink'} textStyle="sm">
          {t(`cust.pay.${r.pay}`)}
        </chakra.span>
      ),
    },
  ];
}

export type RxColumn = 'no' | 'date' | 'doctor' | 'status';

// prescriptionColumns: the number, the day, the doctor and Active / Done.
export function prescriptionColumns({ t, lang }: Words): Column<Prescription, RxColumn>[] {
  return [
    { key: 'no', header: t('cust.rx.col.no'), value: (p) => p.no, cell: (p) => mono(p.no), card: 'title' },
    { key: 'date', header: t('cust.rx.col.date'), value: (p) => sortDay(p.date), cell: (p) => dateText(p.date, lang) },
    { key: 'doctor', header: t('cust.rx.col.doctor'), value: (p) => p.doctor },
    {
      key: 'status',
      header: t('cust.rx.col.status'),
      value: (p) => p.status,
      cell: (p) => (
        <StatusBadge
          status={p.status === 'active' ? 'info' : 'skipped'}
          size="sm"
          label={t(p.status === 'active' ? 'cust.rx.active' : 'cust.rx.done')}
        />
      ),
      card: 'badge',
    },
  ];
}

export type OweColumn = 'no' | 'date' | 'due' | 'left' | 'actions';

interface OweOptions extends Pick<I18n<CustKey>, 't' | 'n' | 'lang'> {
  today: Ymd;
  actions: OweActions;
}

// receivableColumns: the receipt, its day, the due day (red and bold with
// how late), what is left (right), then Receive and the "...".
export function receivableColumns({ t, n, lang, today, actions }: OweOptions): Column<Receivable, OweColumn>[] {
  const due = (r: Receivable) => {
    const late = isLate(r, today);
    return (
      <Stack as="span" gap="0">
        <chakra.span color={late ? 'red.fg' : 'ink'} fontWeight={late ? 'bold' : 'normal'} whiteSpace="nowrap">
          {dateText(r.due, lang)}
        </chakra.span>
        {late && (
          <chakra.span textStyle="xs" color="red.fg">
            {n('cust.owe.late', dayDiff(r.due, today))}
          </chakra.span>
        )}
      </Stack>
    );
  };
  return [
    { key: 'no', header: t('cust.owe.col.no'), value: (r) => r.no, cell: (r) => mono(r.no), card: 'title' },
    { key: 'date', header: t('cust.owe.col.date'), value: (r) => sortDay(r.date), cell: (r) => dateText(r.date, lang) },
    { key: 'due', header: t('cust.owe.col.due'), value: (r) => sortDay(r.due), cell: due },
    { key: 'left', header: t('cust.owe.col.left'), value: leftOf, cell: (r) => money(leftOf(r), lang, true), numeric: true, card: 'badge' },
    { key: 'actions', header: '', cell: (r) => <OweEnd r={r} actions={actions} />, sortable: false, width: '10rem', card: 'badge' },
  ];
}
