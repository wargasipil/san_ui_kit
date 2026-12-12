import { Button } from '@chakra-ui/react';
import { ConfirmDialog, notify, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// The component form: you own the open state.
export default function ConfirmDialogBasic() {
  const { t } = useT<DemoKey>();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" colorPalette="red" variant="outline" onClick={() => setOpen(true)}>
        {t('demo.confirm.deleteWorkflow')}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={(d) => setOpen(d.open)}
        destructive
        title={t('demo.confirm.deleteTitle')}
        description={t('demo.confirm.deleteText')}
        onConfirm={() => {
          notify(t('demo.confirm.deleted'), 'success');
        }}
      />
    </>
  );
}
