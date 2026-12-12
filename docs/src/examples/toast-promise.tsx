import { Button, HStack } from '@chakra-ui/react';
import { notify, toast } from '@wargasipil/san-ui-kit';
import { sleep } from '../data';

export default function ToastPromise() {
  // toast is Chakra's toaster: promise() shows loading, then success or error.
  const save = (ok: boolean) =>
    toast.promise(
      sleep(1500).then(() => {
        if (!ok) throw new Error('Network down');
      }),
      {
        loading: { title: 'Saving…' },
        success: { title: 'Saved' },
        error: (e) => ({ title: 'Not saved', description: (e as Error).message }),
      },
    );

  // notify returns the toast id; update or dismiss it later.
  const progress = async () => {
    const id = notify('Exporting…', 'loading');
    await sleep(1500);
    toast.update(id, { title: 'Export ready', type: 'success', duration: 4000 });
  };

  return (
    <HStack gap="2" wrap="wrap">
      <Button size="sm" colorPalette="brand" onClick={() => save(true)}>
        Save (works)
      </Button>
      <Button size="sm" variant="outline" onClick={() => save(false)}>
        Save (fails)
      </Button>
      <Button size="sm" variant="outline" onClick={progress}>
        Update a toast
      </Button>
    </HStack>
  );
}
