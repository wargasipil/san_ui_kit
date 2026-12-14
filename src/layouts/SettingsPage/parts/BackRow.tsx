import { chakra } from '@chakra-ui/react';
import { icons } from '../../../icons';
import type { ReactNode } from 'react';
import { useSettingsStyles } from '../context';

export interface BackRowProps {
  title: ReactNode;
  // label names the back button for screen readers ("Back to settings").
  label: string;
  onBack(): void;
}

// BackRow tops an open section on phones: a back arrow to the list of
// sections and the section's title. From `md` on it is hidden (the menu
// shows where you are).
export function BackRow({ title, label, onBack }: BackRowProps) {
  const styles = useSettingsStyles();
  return (
    <chakra.div css={styles.back} data-testid="settings-back-row">
      <chakra.button type="button" css={styles.backButton} aria-label={label} onClick={onBack} data-testid="settings-back">
        <icons.back aria-hidden="true" />
      </chakra.button>
      <chakra.h2 css={styles.backTitle}>{title}</chakra.h2>
    </chakra.div>
  );
}
