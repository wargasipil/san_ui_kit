import { Button, chakra, Flex } from '@chakra-ui/react';
import { confirm, notify, SettingsPage, useT } from '@wargasipil/san-ui-kit';
import { KeyRoundIcon, LogOutIcon } from 'lucide-react';
import { type Person, today } from '../data';
import type { ProfKey } from '../messages';
import { agoOf } from '../profile';

export interface SecurityCardProps {
  person: Person;
  // changed is the day the password last changed (it moves when it changes here).
  changed: Person['passwordChanged'];
  devices: number;
  onPassword(): void;
  onSignedOutOthers(): void;
}

// SecurityCard: the password, when it last changed and Change password; the
// devices signed in with Sign out everywhere, which asks first and keeps
// this device signed in.
export function SecurityCard({ changed, devices, onPassword, onSignedOutOthers }: SecurityCardProps) {
  const { t } = useT<ProfKey>();
  const ago = agoOf(changed, today);
  const others = devices - 1;

  const signOutOthers = async () => {
    const ok = await confirm({
      title: t('prof.askTitle'),
      description: t('prof.askText', { n: others }),
      destructive: true,
      confirmLabel: t('prof.askConfirm'),
    });
    if (!ok) return;
    onSignedOutOthers();
    notify(t('prof.signedOutAll', { n: others }), 'success');
  };

  return (
    <SettingsPage.Card title={t('prof.security')} description={t('prof.securityText')}>
      <SettingsPage.Row
        label={t('prof.password')}
        help={t('prof.passwordHelp', { when: t(`prof.ago.${ago.key}`, { n: ago.n }) })}
        labelId="prof-password-label"
      >
        <Button variant="outline" size="sm" onClick={onPassword} data-testid="prof-password">
          <KeyRoundIcon aria-hidden="true" />
          {t('prof.changePassword')}
        </Button>
      </SettingsPage.Row>
      <SettingsPage.Row label={t('prof.sessions')} help={t('prof.sessionsHelp')} labelId="prof-sessions">
        <Flex align="center" gap="3" flexWrap="wrap">
          <chakra.span textStyle="sm" fontWeight="medium" data-testid="prof-devices">
            {t('prof.deviceCount', { n: devices })}
          </chakra.span>
          <Button variant="outline" size="sm" disabled={others < 1} onClick={() => void signOutOthers()}>
            <LogOutIcon aria-hidden="true" />
            {t('prof.signOutAll')}
          </Button>
        </Flex>
      </SettingsPage.Row>
    </SettingsPage.Card>
  );
}
