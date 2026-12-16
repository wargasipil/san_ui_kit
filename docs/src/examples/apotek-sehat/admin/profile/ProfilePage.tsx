import { Button, Stack } from '@chakra-ui/react';
import { AppShell, notify, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { LogOutIcon } from 'lucide-react';
import { useState } from 'react';
import { exampleParam, userHref } from '../../shared/links';
import { ShopFrame } from '../../shared/ShopFrame';
import { today } from './data';
import type { ProfKey } from './messages';
import { AccountCard } from './parts/AccountCard';
import { PasswordDialog } from './parts/PasswordDialog';
import { PreferencesCard } from './parts/PreferencesCard';
import { SecurityCard } from './parts/SecurityCard';
import { personOf } from './profile';

// My profile, opened from the account menu (the avatar at the top right):
// one column of white cards, no section menu. Account: the photo with
// Change photo, the name, email and role read-only with a note on who
// changes them. Preferences: this device only, applied and saved on change.
// Security: Change password (a small dialog) and the signed-in devices with
// Sign out everywhere. Phones: the same cards and a red Sign out at the end.
// ?user=dewi shows a cashier's profile.
export default function ProfilePage() {
  const { t } = useT<ProfKey>();
  const [person] = useState(() => personOf(exampleParam('user')));
  const [changed, setChanged] = useState(person.passwordChanged);
  const [devices, setDevices] = useState(person.devices);
  const [password, setPassword] = useState(false);

  return (
    <ShopFrame page="profile" user={person.name.split(' ')[0]}>
      {/* One column at the left of the content, as wide as a form. The Account page has no menu item, so the
          phone's top bar gets the page title. */}
      <AppShell.Page width="form" mx="0" account title={t('prof.title')}>
        <PageHeader.Root>
          <PageHeader.Title>{t('prof.title')}</PageHeader.Title>
          <PageHeader.Description>{t('prof.description')}</PageHeader.Description>
        </PageHeader.Root>
        <Stack gap="4">
          <AccountCard person={person} usersHref={userHref(person.id)} />
          <PreferencesCard />
          <SecurityCard
            person={person}
            changed={changed}
            devices={devices}
            onPassword={() => setPassword(true)}
            onSignedOutOthers={() => setDevices(1)}
          />
          <Button
            display={{ base: 'flex', md: 'none' }}
            variant="outline"
            colorPalette="red"
            bg="surface"
            w="full"
            onClick={() => notify(t('prof.signedOut'), 'success')}
          >
            <LogOutIcon aria-hidden="true" />
            {t('prof.signOut')}
          </Button>
        </Stack>
      </AppShell.Page>
      <PasswordDialog
        open={password}
        onOpenChange={(d) => setPassword(d.open)}
        onChanged={() => {
          setChanged(today);
          notify(t('prof.pw.changed'), 'success');
        }}
      />
    </ShopFrame>
  );
}
