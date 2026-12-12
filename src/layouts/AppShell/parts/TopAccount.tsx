import { chakra } from '@chakra-ui/react';
import { AccountMenu } from '../../../patterns/Account';
import { useShell, useStyles } from '../context';

// TopAccount is the desktop account button at the end of the top bar (from
// md on): the person icon opening AccountMenu, fed by AppShell.Root's account.
export function TopAccount() {
  const styles = useStyles();
  const { account } = useShell();
  if (!account) return null;
  return (
    <chakra.div css={styles.topAccount}>
      <AccountMenu
        account={account}
        accountHref={account.href}
        onAccountOpen={account.onOpen}
        notificationsHref={account.notificationsHref}
        onNotificationsOpen={account.onNotificationsOpen}
        onSignOut={account.onSignOut}
      />
    </chakra.div>
  );
}
