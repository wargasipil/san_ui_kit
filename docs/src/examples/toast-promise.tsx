import { Button, HStack } from '@chakra-ui/react';
import { notify, toast, useT } from '@wargasipil/san-ui-kit';
import { sleep } from '../data';
import type { DemoKey } from '../demoMessages';

export default function ToastPromise() {
  const { t } = useT<DemoKey>();
  // toast is Chakra's toaster: promise() shows loading, then success or error.
  const save = (ok: boolean) =>
    toast.promise(
      sleep(1500).then(() => {
        if (!ok) throw new Error(t('demo.error.networkDown'));
      }),
      {
        loading: { title: t('demo.toast.saving') },
        success: { title: t('demo.saved') },
        error: (e) => ({ title: t('demo.toast.notSaved'), description: (e as Error).message }),
      },
    );

  // notify returns the toast id; update or dismiss it later.
  const progress = async () => {
    const id = notify(t('demo.toast.exporting'), 'loading');
    await sleep(1500);
    toast.update(id, { title: t('demo.toast.exportReady'), type: 'success', duration: 4000 });
  };

  return (
    <HStack gap="2" wrap="wrap">
      <Button size="sm" colorPalette="brand" onClick={() => save(true)}>
        {t('demo.toast.saveWorks')}
      </Button>
      <Button size="sm" variant="outline" onClick={() => save(false)}>
        {t('demo.toast.saveFails')}
      </Button>
      <Button size="sm" variant="outline" onClick={progress}>
        {t('demo.toast.update')}
      </Button>
    </HStack>
  );
}
