import { HStack } from '@chakra-ui/react';
import { BusyButton, notify, useT } from '@wargasipil/san-ui-kit';
import { sleep } from '../data';
import type { DemoKey } from '../demoMessages';

// A BusyButton whose onClick returns a promise is busy until it settles:
// disabled at once, only a spinner after 0.3 s, its width kept, and a second
// click does nothing. `busy` sets it from the outside instead.
export default function BusyButtonBasic() {
  const { t } = useT<DemoKey>();
  return (
    <HStack gap="2">
      <BusyButton
        colorPalette="brand"
        busyLabel={t('demo.busy.publishing')}
        onClick={async () => {
          await sleep(1500); // the request to the server
          notify(t('demo.busy.published'), 'success');
        }}
      >
        {t('demo.busy.publish')}
      </BusyButton>
      <BusyButton busy busyLabel={t('demo.busy.deleting')} colorPalette="red">
        {t('confirm.delete')}
      </BusyButton>
    </HStack>
  );
}
