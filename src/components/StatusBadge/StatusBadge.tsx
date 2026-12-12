import { Badge, type BadgeProps, chakra } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { type Status, statusPalette } from '../../theme/colors';
import { useSlotStyles } from '../../theme/recipe';
import type { statusBadgeRecipe } from './StatusBadge.recipe';

// StatusBadge shows the state of a run, a check or a job on Chakra's own
// palettes: passed green, failed red, running blue with a pulsing dot,
// warning orange, pending and skipped gray, info blue. Its looks are the
// `sanStatusBadge` recipe on top of Chakra's badge.

export type { Status };
export const statuses = Object.keys(statusPalette) as Status[];

// statusBadgeTexts maps each status to its kit text.
export const statusBadgeTexts = {
  passed: 'status.passed',
  failed: 'status.failed',
  running: 'status.running',
  warning: 'status.warning',
  pending: 'status.pending',
  skipped: 'status.skipped',
  info: 'status.info',
} as const satisfies Record<Status, KitKey>;

export interface StatusBadgeProps extends Omit<BadgeProps, 'colorPalette' | 'children' | 'size' | 'variant'> {
  status: Status;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'subtle' | 'outline' | 'surface' | 'solid';
  // label replaces the text of this one badge.
  label?: ReactNode;
  // translations replaces the status names for every status.
  translations?: Translations<Status>;
  ref?: Ref<HTMLSpanElement>;
}

export function StatusBadge({
  status,
  label,
  variant = 'subtle',
  size = 'md',
  translations,
  css,
  ...rest
}: StatusBadgeProps) {
  const texts = useTexts(statusBadgeTexts, translations);
  const quiet = statusPalette[status] === 'gray';
  const styles = useSlotStyles<typeof statusBadgeRecipe>('sanStatusBadge', { quiet });
  return (
    <Badge
      colorPalette={statusPalette[status]}
      variant={variant}
      size={size}
      data-status={status}
      css={[styles.root, css]}
      {...rest}
    >
      <chakra.span css={styles.indicator} aria-hidden>
        {status === 'running' && <chakra.span css={styles.ping} />}
        <chakra.span css={styles.dot} />
      </chakra.span>
      {label ?? texts.text(status)}
    </Badge>
  );
}
