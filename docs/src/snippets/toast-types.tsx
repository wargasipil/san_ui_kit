import { Button, HStack } from '@chakra-ui/react';
import { notify, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

export default function ToastTypes() {
  const { t } = useT<DemoKey>();
  const undo = { label: t('demo.toast.undo'), onClick: () => notify(t('demo.toast.restored'), 'success') };
  return (
    <HStack gap="2" wrap="wrap">
      <Button size="sm" variant="outline" onClick={() => notify(t('demo.saved'), 'success')}>
        {t('demo.toast.success')}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => notify(t('demo.upload.failed'), 'error', t('demo.toast.answered'))}
      >
        {t('demo.toast.error')}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => notify(t('demo.toast.diskFull'), 'warning', t('demo.toast.diskLeft'))}
      >
        {t('status.warning')}
      </Button>
      <Button size="sm" variant="outline" onClick={() => notify(t('demo.toast.newVersion'), 'info')}>
        {t('status.info')}
      </Button>
      <Button size="sm" variant="outline" onClick={() => notify(t('demo.toast.rowDeleted'), 'info', undefined, undo)}>
        {t('demo.toast.withAction')}
      </Button>
    </HStack>
  );
}
