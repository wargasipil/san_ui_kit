import { Button } from '@chakra-ui/react';
import type { AppShellAction } from '../context';

// OtherAction is a fast action beside the main one from md on: a small
// outline button with the action's icon and label.
export function OtherAction({ action }: { action: AppShellAction }) {
  return (
    <Button
      asChild={!!action.href}
      variant="outline"
      size="sm"
      disabled={action.disabled}
      onClick={() => action.onSelect?.()}
      data-testid={`page-action-${action.value}`}
    >
      {action.href ? (
        <a href={action.href}>
          {action.icon}
          {action.label}
        </a>
      ) : (
        <>
          {action.icon}
          {action.label}
        </>
      )}
    </Button>
  );
}
