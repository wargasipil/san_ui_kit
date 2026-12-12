import { chakra } from '@chakra-ui/react';
import { useId } from 'react';
import { icons } from '../../../icons';
import { useShell, useStyles } from '../context';
import type { MenuItem } from '../menu';
import { CollapsedParent } from './CollapsedParent';
import { ItemContent } from './ItemContent';
import { PageLink } from './PageLink';

export interface MenuParentProps {
  item: MenuItem;
  // collapsed shows icons only (the desktop sidebar while collapsed).
  collapsed?: boolean;
  onNavigate?(): void;
  testIdPrefix: string;
}

// MenuParent is a parent of the menu tree: tapping it only opens or closes
// its pages (one parent open at a time, kept by AppShell.Root).
export function MenuParent({ item, collapsed, onNavigate, testIdPrefix }: MenuParentProps) {
  const styles = useStyles();
  const shell = useShell();
  const id = useId();
  if (collapsed) return <CollapsedParent item={item} testIdPrefix={testIdPrefix} />;
  const open = shell.openParent === item.value;
  const hasCurrent = shell.current?.parent?.value === item.value;
  return (
    <>
      <chakra.button
        type="button"
        css={styles.navItem}
        aria-expanded={open}
        aria-controls={id}
        data-has-current={hasCurrent ? '' : undefined}
        data-testid={`${testIdPrefix}-${item.value}`}
        onClick={() => shell.toggleParent(item.value)}
      >
        <ItemContent item={item} />
        <chakra.span css={styles.navChevron}>
          <icons.next aria-hidden />
        </chakra.span>
      </chakra.button>
      {open && (
        <chakra.ul id={id} css={styles.subList}>
          {(item.children ?? []).map((child) => (
            <li key={child.value}>
              <PageLink item={child} onNavigate={onNavigate} testId={`${testIdPrefix}-${child.value}`} />
            </li>
          ))}
        </chakra.ul>
      )}
    </>
  );
}
