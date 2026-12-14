import { HStack } from '@chakra-ui/react';
import { StatusBadge, useT } from '@wargasipil/san-ui-kit';
import type { Product } from '../data';
import { stockState } from '../filter';
import type { ProdKey } from '../messages';

// StockCell is a medicine's stock in its base unit, with a badge when it
// needs action: amber "Low" under LOW_STOCK, red "Out" at 0.
export function StockCell({ p }: { p: Product }) {
  const { t, lang } = useT<ProdKey>();
  const state = stockState(p);
  return (
    <HStack as="span" gap="2" justify="flex-end">
      <span>{p.stock.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US')}</span>
      {state === 'out' && <StatusBadge status="failed" size="sm" label={t('prod.out')} />}
      {state === 'low' && <StatusBadge status="warning" size="sm" label={t('prod.low')} />}
    </HStack>
  );
}
