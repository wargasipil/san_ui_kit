import { chakra, Menu, Portal } from '@chakra-ui/react';
import type { MouseEvent, ReactNode, Ref } from 'react';
import { icons } from '../../../icons';
import { Avatar } from '../../../components/Avatar';
import { useT, useTexts } from '../../../i18n/context';
import { isLang } from '../../../i18n/translate';
import { isColorModeSetting } from '../../../theme/colorMode';
import { useColorMode } from '../../../theme/colorModeContext';
import { confirmSignOut, langCode } from '../helpers';
import { useAccountStyles } from '../styles';
import { type AccountNavigateDetails, type AccountProfile, accountTexts, type AccountTranslations } from '../types';
import { MenuChoice } from './MenuChoice';

export interface AccountMenuProps {
  account: AccountProfile;
  // accountHref / onAccountOpen: the Account entry opens the Account page.
  accountHref?: string;
  onAccountOpen?(details: AccountNavigateDetails): void;
  // notificationsHref / onNotificationsOpen add the Notifications entry.
  notificationsHref?: string;
  onNotificationsOpen?(details: AccountNavigateDetails): void;
  // onSignOut adds Sign out (in red, after a confirm).
  onSignOut?(): unknown;
  translations?: AccountTranslations;
  ref?: Ref<HTMLButtonElement>;
}

const themeIcon = { light: <icons.themeLight />, dark: <icons.themeDark />, system: <icons.themeSystem /> } as const;

// AccountMenu is the desktop account button (the person icon in a soft brand
// circle) and its short menu: the profile, Account, Notifications, Theme and
// Language with their current values, and Sign out in red.
export function AccountMenu({
  account,
  accountHref,
  onAccountOpen,
  notificationsHref,
  onNotificationsOpen,
  onSignOut,
  translations,
  ref,
}: AccountMenuProps) {
  const styles = useAccountStyles();
  const texts = useTexts(accountTexts, translations);
  const { setting, setColorMode } = useColorMode();
  const { lang, setLang } = useT();
  const link = (value: string, icon: ReactNode, label: string, href?: string, on?: (d: AccountNavigateDetails) => void) => (
    <Menu.Item
      value={value}
      asChild={!!href}
      onClick={(event: MouseEvent<HTMLElement>) => on?.({ event })}
      data-testid={`account-menu-${value}`}
    >
      {href ? (
        <a href={href}>
          <chakra.span css={styles.menuIcon}>{icon}</chakra.span>
          {label}
        </a>
      ) : (
        <>
          <chakra.span css={styles.menuIcon}>{icon}</chakra.span>
          {label}
        </>
      )}
    </Menu.Item>
  );
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <chakra.button
          ref={ref}
          type="button"
          css={styles.trigger}
          aria-label={`${texts.text('menu')}: ${account.name}`}
          data-testid="account-menu"
        >
          <Avatar size="sm" src={account.avatar} />
        </chakra.button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="60" data-testid="account-menu-content">
            <chakra.div css={styles.menuHeader}>
              <Avatar size="md" src={account.avatar} />
              <div>
                <chakra.div css={styles.name}>{account.name}</chakra.div>
                {account.subtitle && <chakra.div css={styles.subtitle}>{account.subtitle}</chakra.div>}
              </div>
            </chakra.div>
            {(accountHref || onAccountOpen) && link('account', <icons.account />, texts.text('account'), accountHref, onAccountOpen)}
            {(notificationsHref || onNotificationsOpen) &&
              link('notifications', <icons.notification />, texts.text('notifications'), notificationsHref, onNotificationsOpen)}
            <MenuChoice
              value="theme"
              icon={themeIcon[setting]}
              label={texts.text('theme')}
              valueText={texts.text(setting)}
              current={setting}
              options={(['light', 'dark', 'system'] as const).map((m) => ({ value: m, label: texts.text(m) }))}
              onChange={(v) => isColorModeSetting(v) && setColorMode(v)}
            />
            <MenuChoice
              value="language"
              icon={<icons.language />}
              label={texts.text('language')}
              valueText={langCode(lang)}
              current={lang}
              options={(['id', 'en'] as const).map((l) => ({ value: l, label: texts.text(l) }))}
              onChange={(v) => isLang(v) && setLang(v)}
            />
            {onSignOut && (
              <Menu.Item
                value="sign-out"
                css={styles.signOutItem}
                onSelect={() => confirmSignOut(texts, onSignOut)}
                data-testid="account-menu-sign-out"
              >
                <icons.signOut />
                {texts.text('signOut')}
              </Menu.Item>
            )}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
