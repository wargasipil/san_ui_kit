import { Button, Dialog, type SystemStyleObject } from '@chakra-ui/react';
import { BusyButton } from '../../../components/BusyButton';

export interface FormDialogFooterProps {
  cancelLabel: string;
  saveLabel: string;
  savingLabel: string;
  busy: boolean;
  css?: SystemStyleObject;
}

// Footer ends the dialog on desktop (guidelines section 6, "Creating
// things", rule 2): Cancel (quiet) then Save (solid, the main action). While
// the form submits, Save shows only a spinner and Cancel is locked.
export function FormDialogFooter({ cancelLabel, saveLabel, savingLabel, busy, css }: FormDialogFooterProps) {
  return (
    <Dialog.Footer css={css}>
      <Dialog.ActionTrigger asChild>
        <Button variant="ghost" disabled={busy} data-testid="form-dialog-cancel">
          {cancelLabel}
        </Button>
      </Dialog.ActionTrigger>
      <BusyButton type="submit" colorPalette="brand" busyLabel={savingLabel} data-testid="form-dialog-save">
        {saveLabel}
      </BusyButton>
    </Dialog.Footer>
  );
}
