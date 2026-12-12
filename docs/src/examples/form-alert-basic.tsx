import { Stack } from '@chakra-ui/react';
import { FormAlert, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

// A FormAlert per status. The text comes from the app; an error is
// announced and takes the focus when it shows inside a form.
export default function FormAlertBasic() {
  const { t, n } = useT<DemoKey>();
  return (
    <Stack gap="3" maxW="sm">
      <FormAlert>{n('auth.wrongCredentialsTries', 4, { minutes: 15 })}</FormAlert>
      <FormAlert status="warning">{t('demo.alert.lastTry')}</FormAlert>
      <FormAlert status="success">{t('auth.passwordSaved')}</FormAlert>
      <FormAlert status="info" title={t('demo.alert.signOutTitle')}>
        {t('auth.signOutOthers')}
      </FormAlert>
    </Stack>
  );
}
