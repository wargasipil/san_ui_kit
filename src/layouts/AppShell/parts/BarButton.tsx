import { Button } from '@chakra-ui/react';
import { type AppShellAction, useStyles } from '../context';

// BarButton is one button of a child page's bottom action bar (phones): the
// main action solid brand on the right, one fast action outline on the left.
// Both show their icon and label and share the bar's width.
export function BarButton({ action, main }: { action: AppShellAction; main: boolean }) {
  const styles = useStyles();
  const content = (
    <>
      {action.icon}
      {action.label}
    </>
  );
  return (
    <Button
      asChild={!!action.href}
      colorPalette={main ? 'brand' : undefined}
      variant={main ? 'solid' : 'outline'}
      css={styles.barButton}
      disabled={action.disabled}
      onClick={() => action.onSelect?.()}
      data-testid={main ? 'bar-main-action' : 'bar-other-action'}
    >
      {action.href ? <a href={action.href}>{content}</a> : content}
    </Button>
  );
}
