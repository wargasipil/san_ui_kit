import { Button, chakra, Dialog, type SystemStyleObject } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { BusyButton } from '../../../components/BusyButton';

export interface FormDialogPhoneBarProps {
  title: ReactNode;
  cancelLabel: string;
  saveLabel: string;
  savingLabel: string;
  busy: boolean;
  styles: Record<'bar' | 'barTitle' | 'barButton', SystemStyleObject>;
}

// PhoneBar is the top bar of the full-screen form on phones (guidelines
// section 6, "Creating things", rule 4): Cancel on the left, the title in the
// middle, Save on the right. Save submits the form around it.
export function FormDialogPhoneBar({ title, cancelLabel, saveLabel, savingLabel, busy, styles }: FormDialogPhoneBarProps) {
  return (
    <chakra.div css={styles.bar} data-testid="form-dialog-bar">
      <chakra.div justifySelf="start">
        <Dialog.ActionTrigger asChild>
          <Button variant="ghost" css={styles.barButton} disabled={busy} data-testid="form-dialog-cancel">
            {cancelLabel}
          </Button>
        </Dialog.ActionTrigger>
      </chakra.div>
      <Dialog.Title css={styles.barTitle}>{title}</Dialog.Title>
      <chakra.div justifySelf="end">
        <BusyButton
          type="submit"
          variant="ghost"
          colorPalette="brand"
          css={styles.barButton}
          busyLabel={savingLabel}
          data-testid="form-dialog-save"
        >
          {saveLabel}
        </BusyButton>
      </chakra.div>
    </chakra.div>
  );
}
