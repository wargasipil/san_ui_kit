import { chakra } from '@chakra-ui/react';
import { BackButton } from '../../../components/BackButton';
import { useFormPage } from '../context';

export interface FormPagePhoneBarProps {
  onCancel(): void;
  cancelLabel: string;
}

// PhoneBar is the top bar of the full-screen form on phones (guidelines
// section 6, "Creating things", rule 4), as FormDialog's: the back arrow on
// the left cancels (its name is the Cancel text), the title next to it. The
// save buttons are in the bottom bar (PhoneActions).
export function PhoneBar({ onCancel, cancelLabel }: FormPagePhoneBarProps) {
  const { title, styles } = useFormPage();
  return (
    <chakra.div css={styles.bar} data-testid="form-page-bar">
      <BackButton
        type="button"
        css={styles.barButton}
        onClick={onCancel}
        aria-label={cancelLabel}
        data-testid="form-page-cancel"
      />
      <chakra.p css={styles.barTitle}>{title}</chakra.p>
    </chakra.div>
  );
}
