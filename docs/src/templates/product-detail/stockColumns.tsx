import { type Column, StatusBadge, todayOf } from '@wargasipil/san-ui-kit';
import { count, type Ctx, dateColumn, money } from './columns';
import type { Batch } from './data';
import { movements, stocktakes } from './data';
import { dateText, daysLeft, expiryLevel, number, ymdKey } from './format';

type Movement = (typeof movements)[number];
type Stocktake = (typeof stocktakes)[number];

// The columns of the Stock tabs. `card` says how a column shows on a phone's card.

// ExpiryBadge marks a batch that expires soon: red under a month, amber
// under three months.
function ExpiryBadge({ batch, t }: { batch: Batch; t: Ctx['t'] }) {
  const days = daysLeft(todayOf(), batch.expiry);
  const level = expiryLevel(days);
  if (level === null) return null;
  const label =
    level === 'urgent' ? t('product.expiredIn.month') : t('product.expiredIn.months', { n: Math.round(days / 30) });
  return <StatusBadge status={level === 'urgent' ? 'failed' : 'warning'} size="sm" label={label} ms="2" />;
}

export function batchColumns({ t, lang }: Ctx): Column<Batch>[] {
  return [
    { key: 'no', header: t('product.col.batch'), value: (b) => b.no, card: 'title' },
    {
      key: 'expiry',
      header: t('product.col.expiry'),
      value: (b) => ymdKey(b.expiry),
      cell: (b) => (
        <>
          {dateText(b.expiry, lang)}
          <ExpiryBadge batch={b} t={t} />
        </>
      ),
    },
    count<Batch>('qty', t('product.col.qty'), (b) => b.qty, lang),
    money<Batch>('cost', t('product.col.cost'), (b) => b.cost),
    { key: 'supplier', header: t('product.col.supplier'), value: (b) => b.supplier },
  ];
}

export function movementColumns(ctx: Ctx): Column<Movement>[] {
  const { t, lang } = ctx;
  return [
    dateColumn<Movement>(ctx),
    { key: 'type', header: t('product.col.type'), value: (m) => t(`product.move.${m.type}`), card: 'badge' },
    {
      key: 'qty',
      header: t('product.col.qty'),
      value: (m) => m.qty,
      cell: (m) => (m.qty > 0 ? `+${number(m.qty, lang)}` : number(m.qty, lang)),
      numeric: true,
    },
    { key: 'ref', header: t('product.col.ref'), value: (m) => m.ref },
  ];
}

export function stocktakeColumns(ctx: Ctx): Column<Stocktake>[] {
  const { t, lang } = ctx;
  return [
    dateColumn<Stocktake>(ctx),
    count<Stocktake>('counted', t('product.col.counted'), (s) => s.counted, lang),
    count<Stocktake>('system', t('product.col.system'), (s) => s.system, lang),
    count<Stocktake>('difference', t('product.col.difference'), (s) => s.counted - s.system, lang),
  ];
}
