import { Button, HStack } from '@chakra-ui/react';
import { notify, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

// Errors of a request: notify.loadError for a failed load (it stays until
// "Try again" or close; the content area stays empty), notify.failed for a
// failed action (8 s). Both show the error's message, its short code and the
// time. Validation answers stay on the form, next to their field.
export default function LoadingErrorToast() {
  const { t } = useT<DemoKey>();
  return (
    <HStack gap="2" wrap="wrap">
      <Button
        variant="outline"
        onClick={() =>
          notify.loadError({
            title: t('demo.runs.loadFailed'),
            error: Object.assign(new Error(t('demo.error.connectionLost')), { code: 'NETWORK_ERROR' }),
            onRetry: () => notify(t('demo.loading.again'), 'info'),
          })
        }
      >
        {t('demo.loading.failLoad')}
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          notify.failed({
            title: t('form.failed'),
            error: Object.assign(new Error(t('demo.error.noAnswer')), { status: 504 }),
            onRetry: () => notify(t('demo.loading.savingAgain'), 'info'),
          })
        }
      >
        {t('demo.loading.failSave')}
      </Button>
    </HStack>
  );
}
