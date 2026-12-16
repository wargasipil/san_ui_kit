import { Stat, SummaryTiles, type Trend, useT } from '@wargasipil/san-ui-kit';
import { type Compared, change, type Totals } from '../figures';
import { money, number, shortMoney } from '../format';
import type { AnaKey } from '../messages';
import { dayCount, type Range } from '../period';

type TileKey = 'sales' | 'cost' | 'profit' | 'perDay';
const all: readonly TileKey[] = ['sales', 'cost', 'profit', 'perDay'];

export interface TilesProps {
  compared: Compared;
  period: Range;
  // short writes the money short and leaves out the comparison line (phones).
  short?: boolean;
  // only lists the tiles to show (default all four).
  only?: readonly TileKey[];
}

// Tiles are the four numbers of the period (sold, cost of goods, profit,
// average per day), each with its change against the period of the same
// length before it ("▲ 9% vs 14 hari sebelumnya"). Rising costs read red.
export function Tiles({ compared, period, short = false, only = all }: TilesProps) {
  const i18n = useT<AnaKey>();
  const { t, lang } = i18n;
  const { now, before } = compared;
  const n = dayCount(period);
  const vs = n === 1 ? t('ana.vsDay') : t('ana.vs', { n: number(n, lang) });
  const tile = (key: TileKey) => {
    const pct = change(now[key], before ? before[key as keyof Totals] : null);
    const trend: Trend = pct === null || pct === 0 ? 'flat' : pct > 0 ? 'up' : 'down';
    return (
      <Stat
        key={key}
        label={t(`ana.tile.${key}`)}
        value={short ? shortMoney(i18n, now[key]) : money(now[key], lang)}
        delta={pct === null ? undefined : `${Math.abs(pct)}%`}
        trend={trend}
        goodWhen={key === 'cost' ? 'down' : 'up'}
        help={short ? undefined : pct === null ? t('ana.noBefore') : vs}
        size={short ? 'sm' : 'md'}
        data-testid={`tile-${key}`}
      />
    );
  };
  return <SummaryTiles.Root>{only.map(tile)}</SummaryTiles.Root>;
}
