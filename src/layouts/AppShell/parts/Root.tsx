import type { HTMLChakraProps } from '@chakra-ui/react';
import type { CSSProperties, Ref } from 'react';
import type { Translations } from '../../../i18n/context';
import { type AppShellAccount, type AppShellValueChangeDetails, ShellContext, withProvider } from '../context';
import { SIDEBAR_KEY } from '../hooks';
import type { MenuTree } from '../menu';
import type { AppShellTextName } from '../texts';
import { useShellState } from '../useShellState';
import { ActionBar } from './ActionBar';

export type AppShellTranslations = Translations<AppShellTextName>;

export interface AppShellRootProps extends Omit<HTMLChakraProps<'div'>, 'defaultValue'> {
  // menu is the app's menu tree, shown by the sidebar and the menu drawer.
  menu?: MenuTree;
  // value / defaultValue / onValueChange: the current page's menu value.
  value?: string;
  defaultValue?: string;
  onValueChange?(details: AppShellValueChangeDetails): void;
  // account is the signed-in user (the desktop account menu, the phone's
  // bottom bar item that opens the Account page).
  account?: AppShellAccount;
  // sidebarCollapsed / defaultSidebarCollapsed / onSidebarCollapsedChange:
  // whether the desktop sidebar shows icons only. Uncontrolled, the choice is
  // kept in localStorage under sidebarStorageKey (null: not kept); until the
  // user chooses, it is collapsed from md to lg and full from lg on.
  sidebarCollapsed?: boolean;
  defaultSidebarCollapsed?: boolean;
  onSidebarCollapsedChange?(details: { collapsed: boolean }): void;
  sidebarStorageKey?: string | null;
  // sidebarWidth is any CSS length (default 15rem).
  sidebarWidth?: string;
  translations?: AppShellTranslations;
  ref?: Ref<HTMLDivElement>;
}

const StyledRoot = withProvider<HTMLDivElement, HTMLChakraProps<'div'>>('div', 'root');

// Root holds the menu, the current page, the account and the sidebar's state
// for every other part, and the phone's slots for the page's actions (the
// round button and the bottom action bar, see ActionBar).
export function AppShellRoot({
  menu = [],
  value,
  defaultValue,
  onValueChange,
  account,
  sidebarCollapsed,
  defaultSidebarCollapsed,
  onSidebarCollapsedChange,
  sidebarStorageKey = SIDEBAR_KEY,
  sidebarWidth,
  translations,
  style,
  children,
  ...rest
}: AppShellRootProps) {
  const state = useShellState({
    menu,
    value,
    defaultValue,
    onValueChange,
    account,
    sidebarCollapsed,
    defaultSidebarCollapsed,
    onSidebarCollapsedChange,
    sidebarStorageKey,
    translations,
  });
  return (
    <ShellContext.Provider value={state}>
      <StyledRoot
        data-testid="app-shell"
        data-san-app-shell=""
        data-bottom-bar={state.bottomBarHidden ? 'hidden' : undefined}
        data-action-bar={state.actionBarShown ? '' : undefined}
        style={sidebarWidth ? ({ '--san-sidebar-width': sidebarWidth, ...style } as CSSProperties) : style}
        {...rest}
      >
        {children}
        <ActionBar />
      </StyledRoot>
    </ShellContext.Provider>
  );
}
