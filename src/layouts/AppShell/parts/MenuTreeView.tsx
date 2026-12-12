import { chakra } from '@chakra-ui/react';
import { useShell, useStyles } from '../context';
import { isParent } from '../menu';
import { MenuGroup } from './MenuGroup';
import { MenuParent } from './MenuParent';
import { PageLink } from './PageLink';

export interface MenuTreeViewProps {
  // collapsed shows icons only (the desktop sidebar while collapsed).
  collapsed?: boolean;
  // onNavigate runs after a page was chosen (the drawer closes itself).
  onNavigate?(): void;
  testIdPrefix: string;
}

// MenuTreeView shows every group, its items and the open parent's pages: the
// same tree in the desktop sidebar and the phone's menu drawer.
export function MenuTreeView({ collapsed, onNavigate, testIdPrefix }: MenuTreeViewProps) {
  const styles = useStyles();
  const shell = useShell();
  return (
    <>
      {shell.groups.map((group) => (
        <MenuGroup key={group.key} group={group}>
          <chakra.ul css={styles.navList}>
            {group.items.map((item) => (
              <li key={item.value}>
                {isParent(item) ? (
                  <MenuParent item={item} collapsed={collapsed} onNavigate={onNavigate} testIdPrefix={testIdPrefix} />
                ) : (
                  <PageLink
                    item={item}
                    onNavigate={onNavigate}
                    testId={`${testIdPrefix}-${item.value}`}
                    tooltip={collapsed}
                  />
                )}
              </li>
            ))}
          </chakra.ul>
        </MenuGroup>
      ))}
    </>
  );
}
