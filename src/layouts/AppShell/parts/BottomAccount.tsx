import { chakra } from '@chakra-ui/react';
import type { MouseEvent } from 'react';
import { icons } from '../../../icons';
import { useShell, useStyles } from '../context';

// BottomAccount is the bottom bar's right item: the person icon and
// "Account", opening the Account page (AppShell.Root's account.href /
// account.onOpen). It shows as current on the Account page.
export function BottomAccount() {
  const styles = useStyles();
  const shell = useShell();
  const { account, texts } = shell;
  const current = shell.page.account;
  if (!account) return <span />;
  const props = {
    css: styles.bottomItem,
    'data-current': current ? '' : undefined,
    'aria-current': current ? ('page' as const) : undefined,
    'data-testid': 'bottom-account',
    title: texts.text('account'),
    onClick: (event: MouseEvent<HTMLElement>) => account.onOpen?.({ event }),
  };
  const content = (
    <>
      <icons.account aria-hidden />
      <chakra.span css={styles.bottomLabel}>{texts.text('account')}</chakra.span>
    </>
  );
  return account.href ? (
    <chakra.a href={account.href} {...props}>
      {content}
    </chakra.a>
  ) : (
    <chakra.button type="button" {...props}>
      {content}
    </chakra.button>
  );
}
