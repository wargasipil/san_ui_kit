import { Button } from '@chakra-ui/react';
import { ConfirmDialog, notify } from '@wargasipil/san-ui-kit';
import { useState } from 'react';

// The component form: you own the open state.
export default function ConfirmDialogBasic() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" colorPalette="red" variant="outline" onClick={() => setOpen(true)}>
        Delete workflow
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        destructive
        title="Delete this workflow?"
        message="Its runs stay in the history. This cannot be undone."
        onConfirm={() => {
          notify('Workflow deleted', 'success');
        }}
      />
    </>
  );
}
