import { Badge, HStack } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { Customer } from '../data';
import type { CustKey } from '../messages';

// IdBadges are the small BPJS and NPWP badges a customer with those numbers
// carries next to the name; nothing without either.
export function IdBadges({ c, size = 'sm' }: { c: Pick<Customer, 'bpjs' | 'npwp'>; size?: 'xs' | 'sm' }) {
  const { t } = useT<CustKey>();
  const badges = [c.bpjs && t('cust.bpjs'), c.npwp && t('cust.npwp')].filter(Boolean);
  if (badges.length === 0) return null;
  return (
    <HStack as="span" gap="1.5" flexShrink={0}>
      {badges.map((b) => (
        <Badge key={b} size={size} colorPalette="brand" variant="subtle">
          {b}
        </Badge>
      ))}
    </HStack>
  );
}
