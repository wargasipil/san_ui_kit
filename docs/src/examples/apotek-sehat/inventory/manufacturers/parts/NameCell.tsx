import { chakra, Stack } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface NameCellProps {
  // picture leads: the manufacturer's logo, the medicine's photo.
  picture: ReactNode;
  name: string;
  // lines are the small muted lines under the name: the code first (in mono),
  // then, on phones, more ("PAB-001 · Jakarta Timur", "84 medicines").
  lines: readonly ReactNode[];
  strong?: boolean;
  // mono writes the first line (a code alone) in the mono font.
  mono?: boolean;
}

// NameCell leads a row and a card (guidelines section 6, rule 1): the
// picture, the name, and the code under it.
export function NameCell({ picture, name, lines, strong = false, mono = true }: NameCellProps) {
  return (
    <chakra.span display="flex" alignItems="center" gap="3" minW="0">
      {picture}
      <Stack as="span" gap="0" minW="0">
        <chakra.span color="ink" fontWeight={strong ? 'semibold' : 'medium'} truncate>
          {name}
        </chakra.span>
        {lines.map((line, i) => (
          <chakra.span
            key={i}
            textStyle="xs"
            fontWeight="normal"
            color="ink.muted"
            fontFamily={mono && i === 0 ? 'mono' : undefined}
          >
            {line}
          </chakra.span>
        ))}
      </Stack>
    </chakra.span>
  );
}
