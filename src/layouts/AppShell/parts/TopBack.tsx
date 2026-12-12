import { BackButton } from '../../../components/BackButton';
import { useShell, useStyles } from '../context';

// TopBack is the phone's back arrow on child pages, where the app icon is
// otherwise (AppShell.Page `back`).
export function TopBack() {
  const styles = useStyles();
  const shell = useShell();
  if (!shell.page.child) return null;
  const href = shell.page.backHref;
  return (
    <BackButton
      href={href}
      css={styles.back}
      translations={{ label: shell.texts.text('back') }}
      onClick={() => {
        const action = shell.backAction.current;
        if (action) action();
        else if (!href) history.back();
      }}
      data-testid="top-back"
    />
  );
}
