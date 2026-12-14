import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { LanguageSwitch } from '../../../components/LanguageSwitch';
import { ThemeSwitch } from '../../../components/ThemeSwitch';
import { useShell, useStyles } from '../context';
import { TopAccount } from './TopAccount';
import { TopBack } from './TopBack';
import { TopTitle } from './TopTitle';

export interface AppShellTopBarProps extends HTMLChakraProps<'header'> {
  // brand is the app's AppShell.Brand.
  brand?: ReactNode;
  // search is an AppShell.Search (or any search field of the app).
  search?: ReactNode;
  // notifications is the bell (NotificationBell); it sits before the page
  // title on phones (not on child pages) and before the switches on desktop.
  notifications?: ReactNode;
  // actions are shown from `md` on before the account menu; default the
  // language and theme switches (phones have them on the Account page).
  // Pass null for none.
  actions?: ReactNode;
  ref?: Ref<HTMLElement>;
}

// TopBar is the thin bar across the top.
//   desktop: brand (icon + name), search | bell, actions (switches), account menu
//   phone:   bell, the page title | search, the page's top-bar actions and
//            its "..." menu (AppShell.PageActions puts them here); a child
//            page shows the back arrow and the title, without the bell. The
//            brand is not shown on phones.
export function AppShellTopBar({ brand, search, notifications, actions, children, css, ...rest }: AppShellTopBarProps) {
  const styles = useStyles();
  const shell = useShell();
  const child = shell.page.child ? '' : undefined;
  return (
    <chakra.header css={[styles.topBar, css]} data-testid="top-bar" {...rest}>
      <TopBack />
      {brand}
      <TopTitle />
      {search && <chakra.div css={styles.topBarSearch}>{search}</chakra.div>}
      <chakra.div css={styles.topBarSpacer} />
      {notifications && (
        <chakra.div css={styles.topBarNotifications} data-child={child}>
          {notifications}
        </chakra.div>
      )}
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
