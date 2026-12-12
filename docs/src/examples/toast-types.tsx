import { Button, HStack } from '@chakra-ui/react';
import { notify } from '@wargasipil/san-ui-kit';

export default function ToastTypes() {
  return (
    <HStack gap="2" wrap="wrap">
      <Button size="sm" variant="outline" onClick={() => notify('Saved', 'success')}>
        Success
      </Button>
      <Button size="sm" variant="outline" onClick={() => notify('Upload failed', 'error', 'The server answered 503.')}>
        Error
      </Button>
      <Button size="sm" variant="outline" onClick={() => notify('Disk almost full', 'warning', '2 GB left.')}>
        Warning
      </Button>
      <Button size="sm" variant="outline" onClick={() => notify('A new version is out', 'info')}>
        Info
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={() => notify('Row deleted', 'info', undefined, { label: 'Undo', onClick: () => notify('Restored', 'success') })}
      >
        With an action
      </Button>
    </HStack>
  );
}
