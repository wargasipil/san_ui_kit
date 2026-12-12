import { chakra, Portal, Tooltip } from '@chakra-ui/react';
import type { MouseEvent, ReactNode } from 'react';
import { useShell, useStyles } from '../context';
import type { MenuItem } from '../menu';
import { ItemContent } from './ItemContent';

export interface PageLinkProps {
  item: MenuItem;
  // onNavigate runs after the page was chosen (the drawer closes itself).
  onNavigate?(): void;
  testId: string;
  // children replace the label (search results with their parent).
  children?: ReactNode;
  // tooltip names the page beside it (the collapsed sidebar).
  tooltip?: boolean;
}

// PageLink is one page of the menu: a link with href, else a button.
export function PageLink({ item, onNavigate, testId, children, tooltip }: PageLinkProps) {
  const styles = useStyles();
  const shell = useShell();
  const props = {
    css: styles.navItem,
    'aria-current': shell.value === item.value ? ('page' as const) : undefined,
    'data-testid': testId,
    onClick: (e: MouseEvent<HTMLElement>) => {
      shell.select(item, e);
      onNavigate?.();
    },
  };
  const content = <ItemContent item={item}>{children}</ItemContent>;
  const el = item.href ? (
    <chakra.a href={item.href} {...props}>
      {content}
    </chakra.a>
  ) : (
    <chakra.button type="button" {...props}>
      {content}
    </chakra.button>
  );
  if (!tooltip) return el;
  return (
    <Tooltip.Root positioning={{ placement: 'right' }} openDelay={200} closeDelay={0}>
      <Tooltip.Trigger asChild>{el}</Tooltip.Trigger>
      <Portal>
        <Tooltip.Positioner>
          <Tooltip.Content>{item.label}</Tooltip.Content>
        </Tooltip.Positioner>
      </Portal>
    </Tooltip.Root>
  );
}
