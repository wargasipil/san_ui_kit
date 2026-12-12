import { chakra, Drawer, Portal } from '@chakra-ui/react';
import { useState } from 'react';
import { SearchInput } from '../../../components/SearchInput';
import { useShell, useStyles } from '../context';
import { MenuResults } from './MenuResults';
import { MenuTreeView } from './MenuTreeView';

// MenuDrawer is the phone's menu: a bottom drawer with a search box and the
// whole menu tree. The bottom bar's middle button opens it.
export function AppShellMenuDrawer() {
  const styles = useStyles();
  const shell = useShell();
  const [query, setQuery] = useState('');
  const close = () => shell.setDrawerOpen(false);
  const label = shell.texts.text('searchMenu');
  return (
    <Drawer.Root
      open={shell.drawerOpen}
      onOpenChange={(e) => {
        shell.setDrawerOpen(e.open);
        if (!e.open) setQuery('');
      }}
      placement="bottom"
    >
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content css={styles.drawerContent} data-testid="menu-drawer">
            <chakra.div css={styles.drawerHandle} aria-hidden />
            <Drawer.Title srOnly>{shell.texts.text('menu')}</Drawer.Title>
            <chakra.div css={styles.drawerSearch}>
              <SearchInput
                size="lg"
                value={query}
                onValueChange={(d) => setQuery(d.value)}
                translations={{ label, placeholder: label }}
                data-testid="menu-search"
              />
            </chakra.div>
            <chakra.nav aria-label={shell.texts.text('navLabel')} css={[styles.nav, styles.drawerBody]}>
              {query.trim() ? (
                <MenuResults query={query} onNavigate={close} />
              ) : (
                <MenuTreeView onNavigate={close} testIdPrefix="menu" />
              )}
            </chakra.nav>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
