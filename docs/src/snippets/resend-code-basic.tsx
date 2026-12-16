import { Stack } from '@chakra-ui/react';
import { notify, ResendCode, useT } from '@wargasipil/san-ui-kit';
import { sleep } from '../data';

// Counting down from 0:10 here (apps usually wait 60 s), then "Resend code":
// busy while the app sends, then the countdown starts again.
export default function ResendCodeBasic() {
  const { t } = useT();
  return (
    <Stack maxW="sm">
      <ResendCode
        seconds={10}
        onResend={async () => {
          await sleep(800); // the request that sends a new code
          notify(t('resend.sent'), 'success');
        }}
      />
    </Stack>
  );
}
