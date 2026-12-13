import { HStack } from '@chakra-ui/react';
import { StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { LOW_STOCK, type Medicine } from '../data';
import { number } from '../format';
import type { MfKey } from '../messages';

// StockCell is a medicine's ready stock with a badge when it needs action:
// amber "Low" under LOW_STOCK, red "Out" at 0; an archived one says so.
export function StockCell({ med }: { med: Medicine }) {
  const { t, lang } = useT<MfKey>();
  const badge = med.archived ? (
    <StatusBadge status="skipped" size="sm" label={t('mf.med.archived')} />
  ) : med.stock === 0 ? (
    <StatusBadge status="failed" size="sm" label={t('mf.med.out')} />
  ) : med.stock < LOW_STOCK ? (
    <StatusBadge status="warning" size="sm" label={t('mf.med.low')} />
  ) : null;
  return (
    <HStack as="span" gap="2" justify="flex-end">
      <span>{number(med.stock, lang)}</span>
      {badge}
    </HStack>
  );
}
