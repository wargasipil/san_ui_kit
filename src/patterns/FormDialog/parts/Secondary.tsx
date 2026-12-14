import { BusyButton } from '../../../components/BusyButton';

export interface FormDialogSecondaryProps {
  label: string;
  savingLabel: string;
  // busy: the form is submitting (the button is locked).
  busy: boolean;
  // saving: this action is the one being submitted (it shows the spinner).
  saving: boolean;
  onPress(): void;
}

// Secondary is FormDialog's second way to save ("Save as request"): an
// outline button, before Save in the desktop footer and on the left of the
// phone's bottom bar. It is not a submit button itself, so Enter in a field
// still means Save; pressing it submits the form as its own action.
export function FormDialogSecondary({ label, savingLabel, busy, saving, onPress }: FormDialogSecondaryProps) {
  return (
    <BusyButton
      variant="outline"
      busy={saving}
      disabled={busy}
      busyLabel={savingLabel}
      onClick={onPress}
      data-testid="form-dialog-secondary"
    >
      {label}
    </BusyButton>
  );
}
