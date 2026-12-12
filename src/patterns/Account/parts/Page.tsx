import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { useTexts } from '../../../i18n/context';
import { useLoadingState } from '../../../loading';
import { useAccountStyles } from '../styles';
import {
  type AccountLink,
  type AccountNotificationChangeDetails,
  type AccountNotificationType,
  type AccountProfile,
  accountTexts,
  type AccountTranslations,
} from '../types';
import { LanguageSetting } from './LanguageSetting';
import { LinkRow } from './LinkRow';
import { ProfileCard } from './ProfileCard';
import { AccountSection } from './Section';
import { SignOutRow } from './SignOutRow';
import { ProfileSkeleton, RowsSkeleton } from './Skeleton';
import { SwitchRow } from './SwitchRow';
import { ThemeSetting } from './ThemeSetting';

export interface AccountPageProps extends Omit<HTMLChakraProps<'div'>, 'title'> {
  // account is the signed-in user; it may be missing while `loading`.
  account?: AccountProfile;
  // notificationTypes are switched on or off one by one (the app's types).
  notificationTypes?: readonly AccountNotificationType[];
  onNotificationTypeChange?(details: AccountNotificationChangeDetails): void;
  // links are the app's rows of the Account section (change password,
  // signed-in devices, about).
  links?: readonly AccountLink[];
  // onSignOut adds Sign out (in red, after a confirm).
  onSignOut?(): unknown;
  // title replaces the page's heading text (default "Account").
  title?: ReactNode;
  // loading shows the profile card and the notification switches as
  // skeletons (after 300 ms); the title and Appearance show at once.
  loading?: boolean;
  translations?: AccountTranslations;
  ref?: Ref<HTMLDivElement>;
}

// AccountPage is the content of the Account page (the bottom bar's right item
// on phones, "Account" in the account menu on desktop): the profile card,
// Appearance (theme and language), Notifications (a switch per type), the
// app's Account rows and Sign out. Put it in AppShell.Page width="detail".
export function AccountPage({
  account,
  notificationTypes = [],
  onNotificationTypeChange,
  links = [],
  onSignOut,
  title,
  loading,
  translations,
  css,
  ...rest
}: AccountPageProps) {
  const styles = useAccountStyles();
  const texts = useTexts(accountTexts, translations);
  const load = useLoadingState(loading);
  return (
    <chakra.div css={[styles.page, css]} data-testid="account-page" {...rest}>
      <chakra.h1 css={styles.pageTitle}>{title ?? texts.text('account')}</chakra.h1>
      {load.show ? (
        <ProfileSkeleton slow={load.slow} text={texts.text} />
      ) : (
        account && !load.timedOut && <ProfileCard account={account} />
      )}
      <AccountSection label={texts.text('appearance')} testId="account-appearance">
        <ThemeSetting texts={texts} />
        <LanguageSetting texts={texts} />
      </AccountSection>
      {load.show ? (
        <AccountSection label={texts.text('notifications')} testId="account-notifications">
          <RowsSkeleton count={Math.max(notificationTypes.length, 3)} />
        </AccountSection>
      ) : (
        !load.timedOut &&
        notificationTypes.length > 0 && (
          <AccountSection label={texts.text('notifications')} testId="account-notifications">
            {notificationTypes.map((t) => (
              <SwitchRow key={t.value} type={t} onChange={onNotificationTypeChange} />
            ))}
          </AccountSection>
        )
      )}
      {(links.length > 0 || onSignOut) && (
        <AccountSection label={texts.text('section')} testId="account-links">
          {links.map((l) => (
            <LinkRow key={l.value} link={l} />
          ))}
          {onSignOut && <SignOutRow texts={texts} onSignOut={onSignOut} />}
        </AccountSection>
      )}
    </chakra.div>
  );
}
