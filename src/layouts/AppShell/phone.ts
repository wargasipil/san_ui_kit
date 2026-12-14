import type { AppShellAction } from './context';

// Where a page's actions go on a phone (below md), as pure functions:
//   'fab' a round solid button at the bottom right, above the bottom bar
//         (a list page's add action)
//   'top' an icon button in the top bar (a quiet main action, or a page
//         that asks for it)
//   'bar' the bottom action bar of a child page: at most two buttons, one
//         fast action on the left, the main action on the right
// Everything that does not get its own button goes into the top bar's "...".

export type PhonePlace = 'fab' | 'top' | 'bar';
export type PhonePlaceOption = 'auto' | PhonePlace;

export interface PhonePlaceInput {
  // child: the page has a back arrow (AppShell.Page `back`).
  child: boolean;
  // quiet: the main action is not the screen's solid button.
  quiet?: boolean;
  // hasMain: the page has a main action (default true).
  hasMain?: boolean;
  phone?: PhonePlaceOption;
}

// phoneActionPlace resolves 'auto': a quiet main stays an icon in the top
// bar; a child page uses the bottom action bar; a top-level page with a
// solid main action gets a FAB; a page with no main action keeps its "..."
// in the top bar. Any other choice is taken as it is.
export function phoneActionPlace({ child, quiet = false, hasMain = true, phone = 'auto' }: PhonePlaceInput): PhonePlace {
  if (phone !== 'auto') return phone;
  if (quiet && hasMain) return 'top';
  if (child) return 'bar';
  return hasMain ? 'fab' : 'top';
}

export interface PhoneActionsInput {
  main?: AppShellAction;
  others?: readonly AppShellAction[];
  more?: readonly AppShellAction[];
  place: PhonePlace;
}

// PhoneActionSplit says which action goes where on a phone.
export interface PhoneActionSplit {
  // top is the main action as the top bar's icon button.
  top?: AppShellAction;
  // fab is the main action as the round button.
  fab?: AppShellAction;
  // barMain (right, solid) and barOther (left, outline): the action bar.
  barMain?: AppShellAction;
  barOther?: AppShellAction;
  // menu is the top bar's "..." menu: the fast actions without a button of
  // their own first, then the other actions.
  menu: AppShellAction[];
}

// phoneActionSplit places the actions for one resolved place.
export function phoneActionSplit({ main, others = [], more = [], place }: PhoneActionsInput): PhoneActionSplit {
  if (place === 'bar') {
    const [first, ...rest] = others;
    return { barMain: main, barOther: first, menu: [...rest, ...more] };
  }
  const menu = [...others, ...more];
  return place === 'fab' ? { fab: main, menu } : { top: main, menu };
}

// hasActionBar: the split fills the bottom action bar.
export function hasActionBar(split: PhoneActionSplit): boolean {
  return !!split.barMain || !!split.barOther;
}

export interface PageTitleInput {
  // title is AppShell.Page's `title`: a text, false for none, or undefined.
  title?: string | false;
  // account marks the Account page, which shows its own heading.
  account?: boolean;
  // label is the current menu item's label.
  label?: string;
}

// pageTitleText is the phone top bar's title: the page's own title, else
// the current menu item's label (on child pages too). title={false} and the
// Account page (it has its own heading) show none.
export function pageTitleText({ title, account = false, label }: PageTitleInput): string | undefined {
  if (title === false) return undefined;
  if (title !== undefined) return title || undefined;
  if (account) return undefined;
  return label || undefined;
}
