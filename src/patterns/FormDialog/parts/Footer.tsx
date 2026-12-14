import { Button, chakra, Dialog, type SystemStyleObject } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { BusyButton } from '../../../components/BusyButton';

export interface FormDialogFooterProps {
  cancelLabel: string;
  saveLabel: string;
  savingLabel: string;
  busy: boolean;
  // saving: Save is the button being submitted (it shows the spinner).
  saving: boolean;
  // secondary is the outline second action, before Save.
  secondary?: ReactNode;
  // summary is the summary line (FormDialogSummaryLine).
  summary?: ReactNode;
  // sheet: the phone's full-screen form, where this is the bottom bar.
  sheet: boolean;
  styles: Record<'footer' | 'actions' | 'actionsRow', SystemStyleObject>;
}

// Footer ends the form. On desktop (guidelines section 6, "Creating
// things", rule 2): the summary on the left, then Cancel (quiet), the
// optional second action (outline) and Save (solid, the main action). On
// phones (rule 4) it is the bottom bar under the scrolling fields: the
// summary line over at most two buttons of equal width, the second action
// on the left and Save on the right (Cancel is the top bar's back arrow).
// While the form submits, the button pressed shows only a spinner and the
// others are locked.
export function FormDialogFooter(props: FormDialogFooterProps) {
  const { cancelLabel, saveLabel, savingLabel, busy, saving, secondary, summary, sheet, styles } = props;
  const save = (
    <BusyButton
      type="submit"
      colorPalette="brand"
      busy={saving}
      disabled={busy}
      busyLabel={savingLabel}
      data-testid="form-dialog-save"
    >
      {saveLabel}
    </BusyButton>
  );
  if (sheet) {
    return (
      <chakra.div css={styles.actions} data-testid="form-dialog-actions">
        {summary}
        <chakra.div css={styles.actionsRow}>
          {secondary}
          {save}
        </chakra.div>
      </chakra.div>
    );
  }
  return (
    <Dialog.Footer css={styles.footer}>
      {summary}
      <Dialog.ActionTrigger asChild>
        <Button variant="ghost" disabled={busy} data-testid="form-dialog-cancel">
          {cancelLabel}
        </Button>
      </Dialog.ActionTrigger>
      {secondary}
      {save}
    </Dialog.Footer>
  );
}
