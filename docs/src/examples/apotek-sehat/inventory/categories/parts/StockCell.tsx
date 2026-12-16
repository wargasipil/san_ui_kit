import { HStack } from '@chakra-ui/react';
import { StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { LOW_STOCK, type Medicine } from '../data';
import type { CatKey } from '../messages';

// StockCell is a medicine's stock with a badge when it needs action: amber
// "Low" under LOW_STOCK, red "Out" at 0.
export function StockCell({ med }: { med: Medicine }) {
  const { t, lang } = useT<CatKey>();
  const badge =
    med.stock === 0 ? (
      <StatusBadge status="failed" size="sm" label={t('cat.med.out')} />
    ) : med.stock < LOW_STOCK ? (
      <StatusBadge status="warning" size="sm" label={t('cat.med.low')} />
    ) : null;
  return (
    <HStack as="span" gap="2" justify="flex-end">
      <span>{med.stock.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US')}</span>
      {badge}
    </HStack>
  );
}
