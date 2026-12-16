import { chakra, Stack } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import type { User } from '../data';
import { Initials } from './Initials';

export interface PersonCellProps {
  u: User;
  // lines are the small muted lines under the name: the email first, then,
  // on phones, more (role and branch, the last sign-in).
  lines: readonly ReactNode[];
  size?: 'sm' | 'md';
}

// PersonCell leads a user's row and card (guidelines section 6, rule 1):
// the initials, the name and the email under it.
export function PersonCell({ u, lines, size = 'sm' }: PersonCellProps) {
  return (
    <chakra.span display="flex" alignItems="center" gap="3" minW="0">
      <Initials name={u.name} size={size} />
      <Stack as="span" gap="0" minW="0">
        <chakra.span color="ink" fontWeight={size === 'md' ? 'semibold' : 'medium'} truncate>
          {u.name}
        </chakra.span>
        {lines.map((line, i) => (
          <chakra.span key={i} textStyle="xs" color="ink.muted">
            {line}
          </chakra.span>
        ))}
      </Stack>
    </chakra.span>
  );
}
