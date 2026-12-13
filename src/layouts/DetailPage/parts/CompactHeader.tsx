import { chakra } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { type DetailActions, useDetail, useStyles } from '../context';
import { ActionButtons } from './ActionButtons';

interface CompactHeaderProps {
  title: ReactNode;
  media?: ReactNode;
  status?: ReactNode;
  actions?: DetailActions;
}

// CompactHeader is the header's one-line form (rule 4): picture, name,
// status badge and the actions, drawn in Root's sticky line once the full
// header has scrolled away. While hidden it is inert, so neither the
// keyboard nor a screen reader meets the copy of the header's buttons.
export function CompactHeader({ title, media, status, actions }: CompactHeaderProps) {
  const styles = useStyles();
  const { compact, compactEl } = useDetail();
  if (!compactEl) return null;
  return createPortal(
    <chakra.div
      css={styles.compactBar}
      data-shown={compact ? '' : undefined}
      aria-hidden={compact ? undefined : true}
      inert={!compact}
      data-testid="detail-compact"
    >
      {media && (
        <chakra.div css={styles.compactMedia} aria-hidden>
          {media}
        </chakra.div>
      )}
      <chakra.div css={styles.compactTitle}>{title}</chakra.div>
      {status}
      <chakra.div css={styles.compactSpacer} />
      {actions && <ActionButtons actions={actions} compact />}
    </chakra.div>,
    compactEl,
  );
}
