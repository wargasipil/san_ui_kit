import { Button, IconButton } from '@chakra-ui/react';
import { type AppShellAction, useStyles } from '../context';

// MainAction is the page's main action, the screen's one solid brand button:
// a labelled button from md on, an icon button in the phone's top bar.
export function MainAction({ action, phone }: { action: AppShellAction; phone: boolean }) {
  const styles = useStyles();
  const testId = phone ? 'top-main-action' : 'page-main-action';
  const content = phone ? (action.icon ?? action.label) : (
    <>
      {action.icon}
      {action.label}
    </>
  );
  const Comp = phone ? IconButton : Button;
  return (
    <Comp
      asChild={!!action.href}
      size={phone ? 'md' : 'sm'}
      css={styles.mainAction}
      disabled={action.disabled}
      aria-label={phone ? action.label : undefined}
      onClick={() => action.onSelect?.()}
      data-testid={testId}
    >
      {action.href ? <a href={action.href}>{content}</a> : content}
    </Comp>
  );
}
