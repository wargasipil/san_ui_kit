import { HStack } from '@chakra-ui/react';
import { AccountMenu, notify, useT } from '@wargasipil/san-ui-kit';
import type { DemoKey } from '../demoMessages';

// The desktop account menu: the person icon opens it. Theme and Language
// change the docs themselves.
export default function AccountMenuExample() {
  const { t } = useT<DemoKey>();
  return (
    <HStack justify="flex-end" minH="22rem" align="flex-start">
      <AccountMenu
        account={{ name: 'San', subtitle: 'Santoso Heri · admin' }}
        onAccountOpen={() => notify(t('demo.account.openAccount'), 'info')}
        onNotificationsOpen={() => notify(t('demo.account.openNotifications'), 'info')}
        onSignOut={() => notify(t('demo.account.signedOut'))}
      />
    </HStack>
  );
}
