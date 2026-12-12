import { chakra } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { icons } from '../../../icons';
import { type Status, statusPalette } from '../../../theme/colors';
import { useNotificationStyles } from '../styles';

// StatusIcon is a notification's status icon in a tinted circle: the icon of
// the status from the kit's map (icons.failed, icons.passed, ...) in the
// status colour: failed red, running blue, warning amber, passed green, info
// blue; pending and skipped gray.
export function StatusIcon({ status = 'info', icon }: { status?: Status; icon?: ReactNode }) {
  const styles = useNotificationStyles();
  const Glyph = icons[status];
  return (
    <chakra.span css={styles.icon} colorPalette={statusPalette[status]} data-status={status} aria-hidden>
      {icon ?? <Glyph />}
    </chakra.span>
  );
}
