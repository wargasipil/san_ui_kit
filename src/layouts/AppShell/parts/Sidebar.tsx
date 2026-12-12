import { chakra, type HTMLChakraProps, IconButton } from '@chakra-ui/react';
import type { Ref } from 'react';
import { icons } from '../../../icons';
import { useShell, useStyles } from '../context';
import { MenuTreeView } from './MenuTreeView';

export interface AppShellSidebarProps extends HTMLChakraProps<'aside'> {
  ref?: Ref<HTMLElement>;
}

// Sidebar is the desktop menu (from `md` on): the menu tree, the app's own
// content at its foot (children: a version, links) and the collapse button.
// Below `md` the bottom bar and its menu drawer take its place.
export function AppShellSidebar({ children, css, ...rest }: AppShellSidebarProps) {
  const styles = useStyles();
  const shell = useShell();
  const { collapsed } = shell;
  const label = shell.texts.text(collapsed ? 'expand' : 'collapse');
  return (
    <chakra.aside css={[styles.sidebar, css]} data-collapsed={collapsed ? '' : undefined} data-testid="sidebar" {...rest}>
      <chakra.nav aria-label={shell.texts.text('navLabel')} css={styles.nav}>
        <MenuTreeView collapsed={collapsed} testIdPrefix="nav" />
      </chakra.nav>
      <chakra.div css={styles.sidebarFooter}>
        {!collapsed && children}
        <IconButton
          variant="ghost"
          size="sm"
          css={styles.collapseButton}
          aria-label={label}
          title={label}
          aria-pressed={collapsed}
          onClick={() => shell.setCollapsed(!collapsed)}
          data-testid="sidebar-collapse"
        >
          {collapsed ? <icons.sidebarExpand /> : <icons.sidebarCollapse />}
        </IconButton>
      </chakra.div>
    </chakra.aside>
  );
}
