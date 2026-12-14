import { Button, chakra } from '@chakra-ui/react';
import { BusyButton } from '../../../components/BusyButton';
import { useFormPage } from '../context';

export interface FormPagePhoneBarProps {
  onCancel(): void;
  cancelLabel: string;
  saveLabel: string;
}

// PhoneBar is the top bar of the full-screen form on phones (guidelines
// section 6, "Creating things", rule 4), as FormDialog's: Cancel on the
// left, the title in the middle, Save on the right.
export function PhoneBar({ onCancel, cancelLabel, saveLabel }: FormPagePhoneBarProps) {
  const { title, busy, intent, texts, styles } = useFormPage();
  return (
    <chakra.div css={styles.bar} data-testid="form-page-bar">
      <chakra.div justifySelf="start">
        <Button variant="ghost" css={styles.barButton} onClick={onCancel} data-testid="form-page-cancel">
          {cancelLabel}
        </Button>
      </chakra.div>
      <chakra.p css={styles.barTitle}>{title}</chakra.p>
      <chakra.div justifySelf="end">
        <BusyButton
          type="submit"
          variant="ghost"
          colorPalette="brand"
          css={styles.barButton}
          busy={busy && intent === 'save'}
          busyLabel={texts.text('saving')}
          data-intent="save"
          data-testid="form-page-save"
        >
          {saveLabel}
        </BusyButton>
      </chakra.div>
    </chakra.div>
  );
}
