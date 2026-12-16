import { Button, HStack } from '@chakra-ui/react';
import { confirm, notify, useT } from '@wargasipil/san-ui-kit';
import { sleep } from '../data';
import type { DemoKey } from '../demoMessages';

// The promise form: confirm() resolves true or false. SanProvider mounts its host.
export default function ConfirmFunction() {
  const { t } = useT<DemoKey>();
  const archive = async () => {
    if (await confirm({ title: t('demo.confirm.archiveTitle', { n: 12 }), confirmLabel: t('demo.confirm.archive') })) {
      notify(t('demo.confirm.archived'), 'success');
    } else {
      notify(t('demo.confirm.kept'), 'info');
    }
  };

  // onConfirm runs while the button spins; a rejection keeps the dialog open with the error.
  const failing = () =>
    confirm({
      title: t('demo.confirm.restartTitle'),
      destructive: true,
      confirmLabel: t('demo.confirm.restart'),
      onConfirm: async () => {
        await sleep(1000);
        throw new Error(t('demo.error.noAnswer'));
      },
    });

  return (
    <HStack gap="2" wrap="wrap">
      <Button size="sm" colorPalette="brand" onClick={archive}>
        {t('demo.confirm.archiveRuns')}
      </Button>
      <Button size="sm" variant="outline" onClick={failing}>
        {t('demo.confirm.failing')}
      </Button>
    </HStack>
  );
}
