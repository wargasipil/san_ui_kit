import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { LanguageSwitch } from '../../../components/LanguageSwitch';
import { ThemeSwitch } from '../../../components/ThemeSwitch';
import { useShell, useStyles } from '../context';
import { TopAccount } from './TopAccount';
import { TopBack } from './TopBack';

export interface AppShellTopBarProps extends HTMLChakraProps<'header'> {
  // brand is the app's AppShell.Brand.
  brand?: ReactNode;
  // search is an AppShell.Search (or any search field of the app).
  search?: ReactNode;
  // notifications is the bell (NotificationBell); it sits next to the app
  // icon on phones and before the switches on desktop.
  notifications?: ReactNode;
  // actions are shown from `md` on before the account menu; default the
  // language and theme switches (phones have them on the Account page).
  // Pass null for none.
  actions?: ReactNode;
  ref?: Ref<HTMLElement>;
}

// TopBar is the thin bar across the top.
//   desktop: brand (icon + name), search | bell, actions (switches), account menu
//   phone:   app icon (or back arrow on child pages), bell | search, the page's
//            main action and its "..." menu (AppShell.PageActions puts them here)
export function AppShellTopBar({ brand, search, notifications, actions, children, css, ...rest }: AppShellTopBarProps) {
  const styles = useStyles();
  const shell = useShell();
  return (
    <chakra.header css={[styles.topBar, css]} data-testid="top-bar" {...rest}>
      <TopBack />
      {brand}
      {search && <chakra.div css={styles.topBarSearch}>{search}</chakra.div>}
      <chakra.div css={styles.topBarSpacer} />
      {notifications && <chakra.div css={styles.topBarNotifications}>{notifications}</chakra.div>}
      {children}
      {actions !== null && (
        <chakra.div css={styles.topBarActions}>
          {actions ?? (
            <>
              <ThemeSwitch />
              <LanguageSwitch />
            </>
          )}
        </chakra.div>
      )}
      <chakra.div css={styles.pageActionsSlot} ref={shell.setPageActionsEl} data-testid="top-page-actions" />
      <TopAccount />
    </chakra.header>
  );
}
