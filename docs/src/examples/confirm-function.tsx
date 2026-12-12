import { Button, HStack } from '@chakra-ui/react';
import { confirm, notify } from '@wargasipil/san-ui-kit';
import { sleep } from '../data';

// The promise form: confirm() resolves true or false. SanProvider mounts its host.
export default function ConfirmFunction() {
  const archive = async () => {
    if (await confirm({ title: 'Archive 12 runs?', confirmLabel: 'Archive' })) {
      notify('Archived', 'success');
    } else {
      notify('Kept as they are', 'info');
    }
  };

  // onConfirm runs while the button spins; a rejection keeps the dialog open with the error.
  const failing = () =>
    confirm({
      title: 'Restart the server?',
      destructive: true,
      confirmLabel: 'Restart',
      onConfirm: async () => {
        await sleep(1000);
        throw new Error('the server did not answer');
      },
    });

  return (
    <HStack gap="2" wrap="wrap">
      <Button size="sm" colorPalette="brand" onClick={archive}>
        Archive runs
      </Button>
      <Button size="sm" variant="outline" onClick={failing}>
        Async confirm that fails
      </Button>
    </HStack>
  );
}
