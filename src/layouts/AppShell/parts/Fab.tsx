import { IconButton } from '@chakra-ui/react';
import { type AppShellAction, useStyles } from '../context';

// Fab is a list page's add action on phones: a round solid brand button with
// the action's icon, at the bottom right above the bottom bar. It hides from
// md on and while DataTable's bulk bar is open (the AppShell recipe).
export function Fab({ action }: { action: AppShellAction }) {
  const styles = useStyles();
  return (
    <IconButton
      asChild={!!action.href}
      colorPalette="brand"
      css={styles.fab}
      disabled={action.disabled}
      aria-label={action.label}
      title={action.label}
      onClick={() => action.onSelect?.()}
      data-san-fab=""
      data-testid="page-fab"
    >
      {action.href ? <a href={action.href}>{action.icon}</a> : action.icon}
    </IconButton>
  );
}
