import { chakra, Stack } from '@chakra-ui/react';
import { type Column, type I18n, StatusBadge } from '@wargasipil/san-ui-kit';
import { medicineOf, type Warehouse } from './data';
import { dateText, number, qtyText } from './format';
import type { Movement, Move, StockCount } from './history';
import type { WhKey } from './messages';
import { MedicineCell } from './parts/MedicineCell';
import { MoveActions } from './parts/MoveActions';

// The columns of the Movements, Stock counts and Stock moves tabs
// (guidelines section 6, rule 1): every column sorts.

type Opts = Pick<I18n<WhKey>, 't' | 'lang'>;
const dayValue = (d: { year: number; month: number; day: number }) => d.year * 10000 + d.month * 100 + d.day;

// mono shows a code (a number, a reference) in the mono font.
const mono =
  <T,>(of: (r: T) => string) =>
  (r: T) => <chakra.span fontFamily="mono">{of(r)}</chakra.span>;

export function movementColumns(i18n: Opts): Column<Movement, 'time' | 'medicine' | 'kind' | 'qty' | 'ref'>[] {
  const { t, lang } = i18n;
  return [
    {
      key: 'time',
      header: t('wh.col.time'),
      value: (r) => `${dayValue(r.date)} ${r.time}`,
      cell: (r) => `${dateText(r.date, lang)} · ${r.time}`,
      card: 'meta',
    },
    {
      key: 'medicine',
      header: t('wh.col.medicine'),
      value: (r) => medicineOf(r.sku).name,
      cell: (r) => <MedicineCell sku={r.sku} />,
      card: 'title',
    },
    { key: 'kind', header: t('wh.col.kind'), value: (r) => r.kind, cell: (r) => t(`wh.mov.${r.kind}` as WhKey) },
    {
      key: 'qty',
      header: t('wh.col.qty'),
      value: (r) => r.qty,
      numeric: true,
      cell: (r) => (
        <chakra.span color={r.qty > 0 ? 'green.fg' : 'red.fg'} fontWeight="medium">
          {r.qty > 0 ? '+' : '−'}
          {qtyText(i18n, Math.abs(r.qty), r.sku)}
        </chakra.span>
      ),
      card: 'badge',
    },
    { key: 'ref', header: t('wh.col.ref'), value: (r) => r.ref, cell: mono((r) => r.ref) },
  ];
}

export function countColumns(i18n: Opts): Column<StockCount, 'no' | 'date' | 'scope' | 'counted' | 'diff' | 'by'>[] {
  const { t, lang } = i18n;
  return [
    { key: 'no', header: t('wh.col.no'), value: (r) => r.no, cell: mono((r) => r.no) },
    {
      key: 'date',
      header: t('wh.col.date'),
      value: (r) => dayValue(r.date),
      cell: (r) => dateText(r.date, lang),
      card: 'title',
    },
    {
      key: 'scope',
      header: t('wh.col.scope'),
      value: (r) => r.scope,
      cell: (r) => (r.scope === 'all' ? t('wh.cnt.all') : r.scope),
    },
    {
      key: 'counted',
      header: t('wh.col.counted'),
      value: (r) => r.counted,
      cell: (r) => number(r.counted, lang),
      numeric: true,
    },
    {
      key: 'diff',
      header: t('wh.col.diff'),
      value: (r) => r.differences,
      numeric: true,
      cell: (r) => (
        <chakra.span color={r.differences > 0 ? 'orange.fg' : 'ink'} fontWeight={r.differences > 0 ? 'semibold' : undefined}>
          {number(r.differences, lang)}
        </chakra.span>
      ),
    },
    { key: 'by', header: t('wh.col.by'), value: (r) => r.by },
  ];
}

export interface MoveColumnsOptions extends Pick<I18n<WhKey>, 't' | 'lang' | 'n'> {
  // here is the warehouse whose page shows the list.
  here: Warehouse;
  nameOf(id: string): string;
  onConfirm(m: Move): unknown;
  // phone: the cards' layout, where the direction and the medicines sit
  // under the number.
  phone: boolean;
}

export function moveColumns(o: MoveColumnsOptions): Column<Move, 'no' | 'direction' | 'lines' | 'status' | 'actions'>[] {
  const { t, lang, here, nameOf, phone } = o;
  const direction = (r: Move) =>
    r.from === here.id ? t('wh.mv.to', { name: nameOf(r.to) }) : t('wh.mv.from', { name: nameOf(r.from) });
  const names = (r: Move) => r.lines.map((l) => medicineOf(l.sku).name).join(', ');
  return [
    {
      key: 'no',
      header: t('wh.col.no'),
      value: (r) => r.no,
      cell: (r) => (
        <Stack as="span" gap="0">
          <chakra.span fontFamily="mono" color="ink">
            {r.no}
          </chakra.span>
          <chakra.span textStyle="xs" color="ink.muted">
            {dateText(r.date, lang)} · {r.by}
          </chakra.span>
          {phone && (
            <chakra.span textStyle="xs" color="ink.muted" whiteSpace="normal">
              {direction(r)}
            </chakra.span>
          )}
          {phone && (
            <chakra.span textStyle="xs" color="ink.muted" whiteSpace="normal">
              {o.n('wh.mv.lines', r.lines.length)}: {names(r)}
            </chakra.span>
          )}
        </Stack>
      ),
      card: 'title',
    },
    {
      key: 'direction',
      header: t('wh.col.direction'),
      value: (r) => (r.from === here.id ? nameOf(r.to) : nameOf(r.from)),
      cell: direction,
      card: 'hidden',
    },
    {
      key: 'lines',
      header: t('wh.col.lines'),
      value: (r) => r.lines.length,
      cell: (r) => (
        <Stack as="span" gap="0" minW="0">
          <chakra.span color="ink">{o.n('wh.mv.lines', r.lines.length)}</chakra.span>
          <chakra.span textStyle="xs" color="ink.muted" truncate maxW="60">
            {names(r)}
          </chakra.span>
        </Stack>
      ),
      card: 'hidden',
    },
    {
      key: 'status',
      header: t('wh.col.status'),
      value: (r) => r.status,
      cell: (r) =>
        r.status === 'done' ? (
          <StatusBadge status="passed" size="sm" label={t('wh.mv.done')} />
        ) : (
          <StatusBadge status="warning" size="sm" label={t('wh.mv.requested', { name: nameOf(r.from) })} />
        ),
      card: 'badge',
    },
    {
      key: 'actions',
      header: '',
      sortable: false,
      cell: (r) => <MoveActions m={r} onConfirm={o.onConfirm} />,
      card: 'badge',
    },
  ];
}
