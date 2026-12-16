import { Box, chakra, Text } from '@chakra-ui/react';
import { type Column, type I18n, StatusBadge } from '@wargasipil/san-ui-kit';
import { supplierOf } from '../../shared/buying/data';
import { type BuyOrder, orderedQty, poStatus, poTotal, receivedQty } from '../../shared/buying/orders';
import { sortKey } from './filter';
import { nextAction } from './status';
import type { PoKey } from './messages';
import { FastButton } from './parts/FastButton';
import { type PoActions, RowMenu } from './parts/RowMenu';
import { dayMonth, money, receivedText, statusText, statusTone } from './words';

export type PoColumn = 'line' | 'no' | 'supplier' | 'received' | 'total' | 'status' | 'actions';

interface ColumnsOptions extends Pick<I18n<PoKey>, 't' | 'lang'> {
  actions: PoActions;
  phone: boolean;
}

// badgeOf is a PO's status badge; on phones a part-received PO says how
// much came in ("Received 50/90 box").
export function badgeOf(t: I18n<PoKey>['t'], o: BuyOrder, phone: boolean) {
  const s = poStatus(o);
  const label = s === 'partial' && phone ? t('po.badgePart', { n: receivedText(t, o) }) : statusText(t, s);
  return <StatusBadge status={statusTone(s)} label={label} size="sm" />;
}

// receivedCell is how much of a PO came in: a bar and "9/14 box".
function receivedCell(t: I18n<PoKey>['t'], o: BuyOrder) {
  const part = orderedQty(o) ? receivedQty(o) / orderedQty(o) : 0;
  return (
    <chakra.span display="flex" alignItems="center" gap="3">
      <Box w="24" h="1.5" rounded="full" bg="bg.muted" flexShrink={0} aria-hidden>
        <Box h="full" rounded="full" bg="brand.solid" w={`${Math.round(part * 100)}%`} />
      </Box>
      <chakra.span whiteSpace="nowrap" fontVariantNumeric="tabular-nums">
        {receivedText(t, o)}
      </chakra.span>
    </chakra.span>
  );
}

// columnsOf gives the PO list (guidelines section 6, rule 1): the number
// with its day under it, the supplier, how much came in, the total, the
// status, then the fast button that follows the status and the "...". A
// phone card shows the supplier and the total, "PO-… · day" with the
// status, and the fast button across the card.
export function columnsOf({ t, lang, actions, phone }: ColumnsOptions): Column<BuyOrder, PoColumn>[] {
  // On a phone card "PO-… · day" is the meta line, without a label; the
  // number column itself stays (hidden) so the filter sheet can sort by it.
  const line: Column<BuyOrder, PoColumn>[] = phone
    ? [{ key: 'line', header: '', sortable: false, cell: (o) => `${o.no} · ${dayMonth(o.created, lang)}`, card: 'meta' }]
    : [];
  return [
    ...line,
    {
      key: 'no',
      header: t('po.col.no'),
      value: sortKey,
      descFirst: true,
      cell: (o) => (
        <chakra.span display="block">
          <chakra.span fontFamily="mono" textStyle="sm" color="ink">
            {o.no}
          </chakra.span>
          <Text textStyle="xs" color="ink.muted">
            {dayMonth(o.created, lang)}
          </Text>
        </chakra.span>
      ),
      card: phone ? 'hidden' : 'meta',
      width: '10rem',
    },
    { key: 'supplier', header: t('po.col.supplier'), value: (o) => supplierOf(o.supplier).name, card: 'title' },
    {
      key: 'received',
      header: t('po.col.received'),
      value: (o) => (orderedQty(o) ? receivedQty(o) / orderedQty(o) : 0),
      cell: (o) => receivedCell(t, o),
      card: 'hidden',
    },
    {
      key: 'total',
      header: t('po.col.total'),
      value: poTotal,
      cell: (o) => <chakra.span fontWeight="semibold">{money(poTotal(o), lang)}</chakra.span>,
      numeric: true,
      card: 'value',
    },
    {
      key: 'status',
      header: t('po.col.status'),
      value: (o) => statusText(t, poStatus(o)),
      cell: (o) => badgeOf(t, o, phone),
      card: 'badge',
    },
    {
      key: 'actions',
      header: '',
      sortable: false,
      cell: (o) =>
        phone ? (
          nextAction(o) && <FastButton o={o} actions={actions} full />
        ) : (
          <chakra.span display="flex" alignItems="center" justifyContent="flex-end" gap="1">
            <FastButton o={o} actions={actions} />
            <RowMenu o={o} actions={actions} />
          </chakra.span>
        ),
      card: 'action',
      width: '10rem',
    },
  ];
}
