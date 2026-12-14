import { chakra, HStack, Stack } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import type { Customer } from '../data';
import { IdBadges } from './IdBadges';
import { Initials } from './Initials';

export interface PersonCellProps {
  c: Customer;
  // lines are the small muted lines under the name: the phone first, then,
  // on phones, more ("last 6 Dec 2026 · 14 purchases").
  lines: readonly ReactNode[];
  size?: 'sm' | 'md';
}

// PersonCell leads a customer's row and card (guidelines section 6, rule 1):
// the initials, the name with a small BPJS or NPWP badge when the customer
// has that number, and the phone under it.
export function PersonCell({ c, lines, size = 'sm' }: PersonCellProps) {
  return (
    <chakra.span display="flex" alignItems="center" gap="3" minW="0">
      <Initials name={c.name} size={size} />
      <Stack as="span" gap="0" minW="0">
        <HStack as="span" gap="1.5" minW="0">
          <chakra.span color="ink" fontWeight={size === 'md' ? 'semibold' : 'medium'} truncate>
            {c.name}
          </chakra.span>
          <IdBadges c={c} size="xs" />
        </HStack>
        {lines.map((line, i) => (
          <chakra.span key={i} textStyle="xs" color="ink.muted">
            {line}
          </chakra.span>
        ))}
      </Stack>
    </chakra.span>
  );
}
