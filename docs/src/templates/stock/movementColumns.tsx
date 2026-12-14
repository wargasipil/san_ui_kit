import { chakra, Stack } from '@chakra-ui/react';
import type { Column } from '@wargasipil/san-ui-kit';
import { medicineOf, type Movement } from './data';
import { dayMonth, number, routeText, signedQty, warehouseName, type Words } from './format';
import { groupOf } from './movementFilter';
import { KindCell } from './parts/KindCell';

export type MovColumn = 'time' | 'medicine' | 'warehouse' | 'kind' | 'qty' | 'left';

const dayValue = (m: Movement) => m.date.year * 10000 + m.date.month * 100 + m.date.day;

// placeText is where a movement happened: the warehouse, or a move's way.
export function placeText(m: Movement): string {
  if (m.kind === 'moveOut' && m.other) return routeText(m.warehouse, m.other);
  if (m.kind === 'moveIn' && m.other) return routeText(m.other, m.warehouse);
  return warehouseName(m.warehouse);
}

// movementColumns gives the Stock movements table (guidelines section 6,
// rule 1): when, the medicine with its batch, the warehouse (a move's way),
// the type with its document, the change (green in, red out) and what is
// left of the batch. A phone card shows the medicine and batch with the
// change at the end of its line, the warehouse and the type under it and
// what is left at the end; the cards come under a heading per day.
export function movementColumns(o: Words & { phone: boolean }): Column<Movement, MovColumn>[] {
  const { t, lang, phone } = o;
  const medBatch = (m: Movement) => `${medicineOf(m.sku).name} · ${m.batch}`;
  return [
    {
      key: 'time',
      header: t('stk.col.time'),
      value: (m) => `${dayValue(m)} ${m.time}`,
      cell: (m) => (
        <chakra.span fontFamily="mono" textStyle="xs">
          {dayMonth(m.date, lang)} {m.time}
        </chakra.span>
      ),
      card: 'hidden',
      width: '8rem',
    },
    {
      key: 'medicine',
      header: t('stk.col.medBatch'),
      value: medBatch,
      cell: (m) =>
        phone ? (
          <Stack as="span" gap="0">
            <chakra.span>{medBatch(m)}</chakra.span>
            <chakra.span textStyle="xs" color="ink.muted" fontWeight="normal">
              {m.time} · {placeText(m)}
            </chakra.span>
            <chakra.span textStyle="xs" color="ink.muted" fontWeight="normal">
              <KindCell m={m} />
            </chakra.span>
          </Stack>
        ) : (
          medBatch(m)
        ),
      card: 'title',
    },
    { key: 'warehouse', header: t('stk.col.warehouse'), value: placeText, card: 'hidden' },
    { key: 'kind', header: t('stk.col.kind'), value: (m) => groupOf(m.kind), cell: (m) => <KindCell m={m} />, card: 'hidden' },
    {
      key: 'qty',
      header: t('stk.col.qty'),
      value: (m) => m.qty,
      numeric: true,
      cell: (m) => (
        <chakra.span color={m.qty > 0 ? 'green.fg' : 'red.fg'} fontWeight="semibold" whiteSpace="nowrap">
          {signedQty(o, m.qty, m.sku)}
        </chakra.span>
      ),
      card: 'value',
    },
    {
      key: 'left',
      header: t('stk.col.after'),
      value: (m) => m.left,
      numeric: true,
      cell: (m) => (phone ? t('stk.mov.left', { qty: number(m.left, lang) }) : number(m.left, lang)),
      card: 'badge',
    },
  ];
}
