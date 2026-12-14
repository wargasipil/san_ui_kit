import { chakra } from '@chakra-ui/react';
import { useShell, useStyles } from '../context';

// ActionBar holds the phone's slots for a page's actions, fixed at the bottom
// (below md): the round button (FAB) of a list page and the bottom action
// bar of a child page (at most two buttons in one row). The page's actions
// are drawn into them (AppShellPhoneActions). The bar shows only while a
// page fills it, and hides while the on-screen keyboard is open; toasts read
// its data-san-bottom-bar mark to sit above it.
export function ActionBar() {
  const styles = useStyles();
  const shell = useShell();
  return (
    <>
      <chakra.div css={styles.fabSlot} ref={shell.setFabEl} data-testid="fab-slot" />
      <chakra.div
        css={styles.actionBar}
        ref={shell.setActionBarEl}
        data-hidden={shell.actionBarShown ? undefined : ''}
        data-san-bottom-bar=""
        data-san-action-bar=""
        data-testid="action-bar"
      />
    </>
  );
}
