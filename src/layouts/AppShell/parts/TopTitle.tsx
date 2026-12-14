import { chakra } from '@chakra-ui/react';
import { useShell, useStyles } from '../context';
import { pageTitleText } from '../phone';

// TopTitle is the page's title in the phone's top bar (below md), after the
// bell (or the back arrow on a child page): AppShell.Page's `title`, else
// the current menu item's label. It is the page's h1 on phones; from md on it
// is gone and PageHeader.Title is the h1 again.
export function TopTitle() {
  const styles = useStyles();
  const { page, current } = useShell();
  const text = pageTitleText({ title: page.title, account: page.account, label: current?.item.label });
  if (!text) return null;
  return (
    <chakra.h1 css={styles.topTitle} title={text} data-testid="top-title">
      {text}
    </chakra.h1>
  );
}
