import { createSlotRecipeContext } from '@chakra-ui/react';
import { createContext, type MouseEvent, type ReactNode, type RefObject, useContext } from 'react';
import type { Texts } from '../../i18n/context';
import type { AccountProfile } from '../../patterns/Account';
import type { MenuHit, MenuItem, NormalGroup } from './menu';
import type { AppShellTextName } from './texts';

// The types and the state the AppShell parts share, kept by AppShell.Root.

export const { withProvider, withContext, useStyles } = createSlotRecipeContext({ key: 'sanAppShell' });

// AppShellAction is a page action: the main action and the "..." entries.
export interface AppShellAction {
  value: string;
  label: string;
  icon?: ReactNode;
  // href makes the action a link; onSelect runs on a click either way.
  href?: string;
  onSelect?(): void;
  // destructive shows the action in red.
  destructive?: boolean;
  disabled?: boolean;
  // quiet shows a main action that is not the screen's solid button (a
  // statement's Download PDF): an outline button from md on, a plain brand
  // icon in the phone's top bar.
  quiet?: boolean;
}

export interface AppShellNavigateDetails {
  event: MouseEvent<HTMLElement>;
}

// AppShellAccount is the signed-in user: the desktop account menu and the
// phone's bottom bar (its right item opens the Account page).
export interface AppShellAccount extends AccountProfile {
  // href / onOpen: the Account page.
  href?: string;
  onOpen?(details: AppShellNavigateDetails): void;
  // notificationsHref / onNotificationsOpen add Notifications to the menu.
  notificationsHref?: string;
  onNotificationsOpen?(details: AppShellNavigateDetails): void;
  // onSignOut adds Sign out to the menu (it asks first).
  onSignOut?(): unknown;
}

export interface AppShellValueChangeDetails {
  value: string;
  item: MenuItem;
  // event is the click; call event.preventDefault() to route on the client
  // instead of following the item's href.
  event: MouseEvent<HTMLElement>;
}

// PageState is what the current AppShell.Page tells the bars.
export interface PageState {
  // child pages get a back arrow in the phone's top bar and no navigation bar.
  child: boolean;
  backHref?: string;
  // bottomBar=false hides the phone's bottom bar (form pages with their own
  // Save/Cancel bar).
  bottomBar: boolean;
  // account marks the Account page (the bottom bar's account item is current).
  account: boolean;
  // title is the page's title in the phone's top bar: undefined for the
  // current menu item's label, false for none (AppShell.Page `title`).
  title?: string | false;
}

export const defaultPage: PageState = { child: false, bottomBar: true, account: false };

export interface ShellState {
  texts: Texts<AppShellTextName>;
  groups: NormalGroup[];
  value: string | undefined;
  current: MenuHit | undefined;
  select(item: MenuItem, event: MouseEvent<HTMLElement>): void;
  openParent: string | null;
  toggleParent(parent: string): void;
  collapsed: boolean;
  setCollapsed(collapsed: boolean): void;
  account?: AppShellAccount;
  page: PageState;
  setPage(page: PageState): void;
  backAction: RefObject<(() => void) | undefined>;
  pageActionsEl: HTMLElement | null;
  setPageActionsEl(el: HTMLElement | null): void;
  // fabEl and actionBarEl are the phone's round button and bottom action
  // bar, where the page's actions are drawn (phone.ts says which go where).
  fabEl: HTMLElement | null;
  setFabEl(el: HTMLElement | null): void;
  actionBarEl: HTMLElement | null;
  setActionBarEl(el: HTMLElement | null): void;
  // claimActionBar shows the action bar until the returned release runs.
  claimActionBar(): () => void;
  // actionBarShown: the action bar shows (it hides the navigation bar).
  actionBarShown: boolean;
  drawerOpen: boolean;
  setDrawerOpen(open: boolean): void;
  bottomBarHidden: boolean;
}

export const ShellContext = createContext<ShellState | null>(null);

export function useShell(): ShellState {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error('AppShell parts must be inside <AppShell.Root>');
  return ctx;
}
