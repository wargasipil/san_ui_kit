import { AccountPage, icons, notify, useT } from '@wargasipil/san-ui-kit';
import { KeyRoundIcon, SmartphoneIcon, UnplugIcon } from 'lucide-react';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// The Account page. In an app it sits in <AppShell.Page width="detail" account>.
// The app keeps which notification types are on; their labels are its own texts.
export default function AccountPageExample() {
  const { t } = useT<DemoKey>();
  const [on, setOn] = useState(['run-failed', 'browser']);
  const types = [
    { value: 'run-failed', label: t('demo.account.runFailed'), icon: <icons.failed /> },
    { value: 'run-done', label: t('demo.account.runDone'), icon: <icons.passed /> },
    { value: 'browser', label: t('demo.account.browserLost'), icon: <UnplugIcon /> },
  ].map((type) => ({ ...type, enabled: on.includes(type.value) }));
  return (
    <AccountPage
      account={{ name: 'San', subtitle: 'Santoso Heri · admin' }}
      notificationTypes={types}
      onNotificationTypeChange={({ value, enabled }) =>
        setOn((all) => (enabled ? [...all, value] : all.filter((v) => v !== value)))
      }
      links={[
        {
          value: 'password',
          label: t('demo.account.changePassword'),
          icon: <KeyRoundIcon />,
          onSelect: () => notify(t('demo.account.changePassword')),
        },
        { value: 'devices', label: t('demo.account.devices'), icon: <SmartphoneIcon />, detail: '2' },
        { value: 'about', label: t('demo.account.about'), icon: <icons.info />, detail: 'v0.3.0' },
      ]}
      onSignOut={() => notify(t('demo.account.signedOut'))}
    />
  );
}
