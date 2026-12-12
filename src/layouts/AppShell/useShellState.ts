import { useControllableState } from '@chakra-ui/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type Translations, useTexts } from '../../i18n/context';
import {
  type AppShellAccount,
  type AppShellValueChangeDetails,
  defaultPage,
  type PageState,
  type ShellState,
} from './context';
import { MD_TO_LG, readCollapsed, storeCollapsed, useKeyboardOpen, useMedia } from './hooks';
import { findMenuItem, menuPages, type MenuTree, normalizeMenu, openAfterNavigate, parentOf, toggleParent } from './menu';
import { appShellTexts, type AppShellTextName } from './texts';

export interface ShellOptions {
  menu: MenuTree;
  value?: string;
  defaultValue?: string;
  onValueChange?(details: AppShellValueChangeDetails): void;
  account?: AppShellAccount;
  sidebarCollapsed?: boolean;
  defaultSidebarCollapsed?: boolean;
  onSidebarCollapsedChange?(details: { collapsed: boolean }): void;
  sidebarStorageKey: string | null;
  translations?: Translations<AppShellTextName>;
}

// useShellState keeps the state of AppShell.Root: the current page, the one
// open parent, the sidebar's collapsed state, what the page tells the bars,
// the menu drawer and the bottom bar's visibility.
export function useShellState(o: ShellOptions): ShellState {
  const { menu, onValueChange, sidebarCollapsed, sidebarStorageKey, onSidebarCollapsedChange } = o;
  const texts = useTexts(appShellTexts, o.translations);
  const groups = useMemo(() => normalizeMenu(menu), [menu]);
  const [value, setValue] = useControllableState<string | undefined>({
    value: o.value,
    defaultValue: () => o.defaultValue ?? menuPages(normalizeMenu(menu))[0]?.item.value,
  });
  const current = useMemo(() => findMenuItem(groups, value), [groups, value]);

  // Only one parent is open; the current page's parent opens by itself.
  const [openParent, setOpenParent] = useState<string | null>(() => parentOf(groups, value) ?? null);
  useEffect(() => setOpenParent((open) => openAfterNavigate(groups, open, value)), [groups, value]);

  // Sidebar: the user's choice, else collapsed from md to lg.
  const midWidth = useMedia(MD_TO_LG);
  const [chosen, setChosen] = useState<boolean | undefined>(
    () => readCollapsed(sidebarStorageKey) ?? o.defaultSidebarCollapsed,
  );
  const collapsed = sidebarCollapsed ?? chosen ?? midWidth;
  const setCollapsed = useCallback(
    (next: boolean) => {
      if (sidebarCollapsed === undefined) {
        storeCollapsed(sidebarStorageKey, next);
        setChosen(next);
      }
      onSidebarCollapsedChange?.({ collapsed: next });
    },
    [sidebarCollapsed, sidebarStorageKey, onSidebarCollapsedChange],
  );

  const [page, setPageState] = useState<PageState>(defaultPage);
  const setPage = useCallback(
    (next: PageState) =>
      setPageState((p) =>
        p.child === next.child &&
        p.backHref === next.backHref &&
        p.bottomBar === next.bottomBar &&
        p.account === next.account
          ? p
          : next,
      ),
    [],
  );
  const backAction = useRef<(() => void) | undefined>(undefined);
  const [pageActionsEl, setPageActionsEl] = useState<HTMLElement | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const keyboard = useKeyboardOpen();
  const bottomBarHidden = !page.bottomBar || keyboard;

  return useMemo<ShellState>(
    () => ({
      texts,
      groups,
      value,
      current,
      select: (item, event) => {
        onValueChange?.({ value: item.value, item, event });
        setValue(item.value);
      },
      openParent,
      toggleParent: (parent) => setOpenParent((open) => toggleParent(open, parent)),
      collapsed,
      setCollapsed,
      account: o.account,
      page,
      setPage,
      backAction,
      pageActionsEl,
      setPageActionsEl,
      drawerOpen,
      setDrawerOpen,
      bottomBarHidden,
    }),
    [
      texts,
      groups,
      value,
      current,
      onValueChange,
      setValue,
      openParent,
      collapsed,
      setCollapsed,
      o.account,
      page,
      setPage,
      pageActionsEl,
      drawerOpen,
      bottomBarHidden,
    ],
  );
}
