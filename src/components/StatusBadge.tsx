import { Badge, type BadgeProps, Box } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { useT } from '../i18n/context';
import { type Status, statusPalette } from '../theme/colors';

// StatusBadge shows the state of a run, a check or a job on Chakra's own
// palettes: passed green, failed red, running blue with a pulsing dot,
// warning orange, pending and skipped gray, info blue.

export type { Status };
export const statuses = Object.keys(statusPalette) as Status[];

export interface StatusBadgeProps extends Omit<BadgeProps, 'colorPalette' | 'children'> {
  status: Status;
  // label replaces the translated default text.
  label?: ReactNode;
}

// Gray states get a mid-gray dot: gray's solid is near black / white, which reads as a strong state.
function Dot({ pulse, quiet }: { pulse: boolean; quiet: boolean }) {
  const bg = quiet ? 'gray.500' : 'colorPalette.solid';
  return (
    <Box as="span" position="relative" display="inline-flex" boxSize="2" flexShrink={0} aria-hidden>
      {pulse && (
        <Box
          as="span"
          position="absolute"
          inset="0"
          rounded="full"
          bg={bg}
          opacity={0.6}
          animation="ping"
          css={{ '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }}
        />
      )}
      <Box as="span" position="relative" boxSize="2" rounded="full" bg={bg} />
    </Box>
  );
}

export function StatusBadge({ status, label, variant = 'subtle', size = 'md', ...rest }: StatusBadgeProps) {
  const { t } = useT();
  return (
    <Badge
      colorPalette={statusPalette[status]}
      variant={variant}
      size={size}
      gap="1.5"
      data-status={status}
      {...rest}
    >
      <Dot pulse={status === 'running'} quiet={statusPalette[status] === 'gray'} />
      {label ?? t(`status.${status}`)}
    </Badge>
  );
}
