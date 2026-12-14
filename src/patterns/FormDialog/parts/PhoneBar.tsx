import { chakra, Dialog, type SystemStyleObject } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { BackButton } from '../../../components/BackButton';

export interface FormDialogPhoneBarProps {
  title: ReactNode;
  cancelLabel: string;
  busy: boolean;
  styles: Record<'bar' | 'barTitle' | 'barButton', SystemStyleObject>;
}

// PhoneBar is the top bar of the full-screen form on phones (guidelines
// section 6, "Creating things", rule 4), as FormPage's: the back arrow on
// the left cancels (its name is the Cancel text), the title next to it. The
// save buttons are in the bottom bar (PhoneActions).
export function FormDialogPhoneBar({ title, cancelLabel, busy, styles }: FormDialogPhoneBarProps) {
  return (
    <chakra.div css={styles.bar} data-testid="form-dialog-bar">
      <Dialog.ActionTrigger asChild>
        <BackButton
          type="button"
          css={styles.barButton}
          disabled={busy}
          aria-label={cancelLabel}
          data-testid="form-dialog-cancel"
        />
      </Dialog.ActionTrigger>
      <Dialog.Title css={styles.barTitle}>{title}</Dialog.Title>
    </chakra.div>
  );
}
