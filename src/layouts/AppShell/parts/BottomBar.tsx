import { chakra, type HTMLChakraProps, IconButton } from '@chakra-ui/react';
import type { Ref } from 'react';
import { icons } from '../../../icons';
import { useShell, useStyles } from '../context';
import { BottomAccount } from './BottomAccount';
import { BottomCurrent } from './BottomCurrent';
import { AppShellMenuDrawer } from './MenuDrawer';

export interface AppShellBottomBarProps extends HTMLChakraProps<'nav'> {
  ref?: Ref<HTMLElement>;
}

// BottomBar is the phone's navigation (below `md`), exactly three items:
//   left   the current page (BottomCurrent)
//   middle the menu button (soft brand), opening the menu drawer with every
//          item and a search
//   right  the account (BottomAccount), opening the Account page
// It hides on pages with bottomBar={false} and while the keyboard is open,
// and keeps clear of the iPhone's home indicator (safe area). Toasts read its
// data-san-bottom-bar mark to sit above it (the `sanToast` recipe).
export function AppShellBottomBar({ css, ...rest }: AppShellBottomBarProps) {
  const styles = useStyles();
  const shell = useShell();
  return (
    <>
      <chakra.nav
        aria-label={shell.texts.text('navLabel')}
        css={[styles.bottomBar, css]}
        data-hidden={shell.bottomBarHidden ? '' : undefined}
        data-testid="bottom-bar"
        data-san-bottom-bar=""
        {...rest}
      >
        <BottomCurrent />
        <IconButton
          css={styles.menuButton}
          aria-label={shell.texts.text('menu')}
          aria-haspopup="dialog"
          aria-expanded={shell.drawerOpen}
          onClick={() => shell.setDrawerOpen(true)}
          data-testid="bottom-menu"
        >
          <icons.menu />
        </IconButton>
        <BottomAccount />
      </chakra.nav>
      <AppShellMenuDrawer />
    </>
  );
}
