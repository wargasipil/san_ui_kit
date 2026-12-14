import { SimpleGrid } from '@chakra-ui/react';
import { Stat, useT } from '@wargasipil/san-ui-kit';
import { averageOf } from '../dashboard';
import { type CashierNumbers, lastSale, type Period } from '../data';
import { money, number, shortMoney } from '../format';
import type { SdKey } from '../messages';

export interface CashierTilesProps {
  numbers: CashierNumbers;
  period: Period;
  phone: boolean;
}

// CashierTiles are the cashier's own numbers: her sales in the period, the
// items she sold and her last sale (which stays the same in every period).
export function CashierTiles({ numbers: n, period, phone }: CashierTilesProps) {
  const words = useT<SdKey>();
  const { t } = words;
  // Phones show the smaller tiles, two by two.
  const size = phone ? 'sm' : 'md';
  const avg = money(words, averageOf(n.total, n.count));
  return (
    <SimpleGrid columns={{ base: 2, md: 3 }} gap="3" data-testid="cashier-tiles">
      <Stat
        size={size}
        label={t('sd.my.sales', { when: t(`sd.when.${period}`) })}
        value={phone ? shortMoney(words, n.total) : money(words, n.total)}
        help={t('sd.my.salesHelp', { n: number(words, n.count) })}
      />
      <Stat size={size} label={t('sd.my.items')} value={number(words, n.items)} help={t('sd.my.itemsHelp', { money: avg })} />
      <Stat size={size} label={t('sd.my.last')} value={lastSale.time} help={lastSale.no} gridColumn={{ base: 'span 2', md: 'auto' }} />
    </SimpleGrid>
  );
}
