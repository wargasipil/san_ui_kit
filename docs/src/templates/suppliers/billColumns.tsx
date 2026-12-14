import { chakra, Stack } from '@chakra-ui/react';
import { type Column, formatMoney, type I18n, StatusBadge, type Ymd } from '@wargasipil/san-ui-kit';
import { type Bill, type BillStatus, billStatus, dayDiff, dueState, leftOf } from './ledger';
import type { SupKey } from './messages';
import { BillEnd, type BillActions } from './parts/BillEnd';
import { dateText } from './words';

// The columns of the Bills & payments tab (Detail pages rule 7): the PO, the
// day the goods came in, the due day (red and bold with how late, amber when
// due soon), what is left (right), the status, then Pay and the "...".

export type BillColumn = 'po' | 'received' | 'due' | 'left' | 'status' | 'actions';

const badge: Record<BillStatus, 'failed' | 'warning' | 'passed'> = { unpaid: 'failed', partial: 'warning', paid: 'passed' };
// Sorting by status puts what is still owed first.
const rank: Record<BillStatus, number> = { unpaid: 0, partial: 1, paid: 2 };

const sortDay = (d: Ymd) => d.year * 10_000 + d.month * 100 + d.day;

interface Options extends Pick<I18n<SupKey>, 't' | 'n' | 'lang'> {
  today: Ymd;
  actions: BillActions;
}

export function billColumns({ t, n, lang, today, actions }: Options): Column<Bill, BillColumn>[] {
  const dueCell = (b: Bill) => {
    const state = dueState(b, today);
    const color = state === 'late' ? 'red.fg' : state === 'soon' ? 'orange.fg' : 'ink';
    return (
      <Stack as="span" gap="0">
        <chakra.span color={color} fontWeight={state === 'late' ? 'bold' : 'normal'} whiteSpace="nowrap">
          {dateText(b.due, lang)}
        </chakra.span>
        {state === 'late' && (
          <chakra.span textStyle="xs" color="red.fg">
            {n('sup.bill.late', dayDiff(b.due, today))}
          </chakra.span>
        )}
      </Stack>
    );
  };
  return [
    {
      key: 'po',
      header: t('sup.bill.col.po'),
      value: (b) => b.po,
      cell: (b) => (
        <chakra.span fontFamily="mono" textStyle="sm" color="ink">
          {b.po}
        </chakra.span>
      ),
      card: 'title',
    },
    { key: 'received', header: t('sup.bill.col.received'), value: (b) => sortDay(b.received), cell: (b) => dateText(b.received, lang) },
    { key: 'due', header: t('sup.bill.col.due'), value: (b) => sortDay(b.due), cell: dueCell },
    {
      key: 'left',
      header: t('sup.bill.col.left'),
      value: leftOf,
      cell: (b) => (
        <chakra.span fontWeight="semibold" whiteSpace="nowrap" fontVariantNumeric="tabular-nums">
          {formatMoney(leftOf(b), lang)}
        </chakra.span>
      ),
      numeric: true,
    },
    {
      key: 'status',
      header: t('sup.bill.col.status'),
      value: (b) => rank[billStatus(b)],
      cell: (b) => <StatusBadge status={badge[billStatus(b)]} size="sm" label={t(`sup.bill.status.${billStatus(b)}`)} />,
      card: 'badge',
    },
    { key: 'actions', header: '', cell: (b) => <BillEnd bill={b} actions={actions} />, sortable: false, width: '7.5rem', card: 'badge' },
  ];
}
