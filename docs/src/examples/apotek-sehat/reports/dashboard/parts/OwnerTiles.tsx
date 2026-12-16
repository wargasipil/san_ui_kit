import { SimpleGrid } from '@chakra-ui/react';
import { Stat, useT } from '@wargasipil/san-ui-kit';
import { averageOf, changeOf, marginOf } from '../dashboard';
import { drawerCash, type OwnerNumbers, type Period } from '../data';
import { money, number, shortMoney } from '../format';
import type { SdKey } from '../messages';

export interface OwnerTilesProps {
  numbers: OwnerNumbers;
  period: Period;
  // day is the weekday the change compares with ("Senin").
  day: string;
  // phone shows short money and only the change (2 x 2 tiles).
  phone: boolean;
}

// OwnerTiles are the four numbers of the shop's health: revenue, profit and
// sales with their change against the period before, and the cash in the
// drawer now.
export function OwnerTiles({ numbers: n, period, day, phone }: OwnerTilesProps) {
  const words = useT<SdKey>();
  const { t } = words;
  // Phones show the smaller tiles, two by two.
  const size = phone ? 'sm' : 'md';
  const show = (v: number) => (phone ? shortMoney(words, v) : money(words, v));
  const tile = (now: number, before: number) => {
    const c = changeOf(now, before);
    return { delta: `${c.percent}%`, trend: c.trend };
  };
  const vs = t(`sd.vs.${period}`, { day });
  const avg = money(words, averageOf(n.revenue, n.count));

  return (
    <SimpleGrid columns={{ base: 2, lg: 4 }} gap="3" data-testid="owner-tiles">
      <Stat size={size} label={t('sd.tile.revenue')} value={show(n.revenue)} {...tile(n.revenue, n.prevRevenue)} help={phone ? undefined : vs} />
      <Stat
        size={size}
        label={t('sd.tile.profit')}
        value={show(n.profit)}
        {...tile(n.profit, n.prevProfit)}
        help={phone ? undefined : t('sd.tile.margin', { n: marginOf(n.profit, n.revenue) })}
      />
      <Stat
        size={size}
        label={t('sd.tile.count')}
        value={number(words, n.count)}
        {...tile(n.count, n.prevCount)}
        help={phone ? undefined : t('sd.tile.average', { money: avg })}
      />
      <Stat size={size} label={t('sd.tile.cash')} value={show(drawerCash)} help={phone ? undefined : t('sd.tile.drawer')} />
    </SimpleGrid>
  );
}
