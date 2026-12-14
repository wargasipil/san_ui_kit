import { createSlotRecipeContext } from '@chakra-ui/react';
import { createContext, useContext } from 'react';
import type { Texts } from '../../i18n/context';
import type { AppShellAction } from '../AppShell/context';
import type { DetailTab, TabSection } from './tabs';
import type { DetailPageTextName } from './texts';

// The state the DetailPage parts share, kept by DetailPage.Root.

export const { withProvider, withContext, useStyles } = createSlotRecipeContext({ key: 'sanDetailPage' });

// DetailAction is one action of the header: the same shape as the app
// shell's page actions (value, label, icon, href or onSelect, destructive).
export type DetailAction = AppShellAction;

// DetailActions are the header's actions (rule 1): one solid main action,
// others as outline buttons, the rest in the "..." menu. On phones inside
// AppShell the main action (right) and the first of the others (left) sit in
// the bottom action bar, the rest in the top bar's "..." menu; a quiet main
// action stays an icon in the top bar (rule 9). An action a role cannot use
// is left out (rule 8).
export interface DetailActions {
  main?: DetailAction;
  others?: readonly DetailAction[];
  more?: readonly DetailAction[];
}

export interface DetailState {
  texts: Texts<DetailPageTextName>;
  sections: TabSection[];
  tabs: DetailTab[];
  // value is the tab on show (undefined only without tabs).
  value: string | undefined;
  select(value: string): void;
  // compact: the full header has scrolled away and the one-line header shows.
  compact: boolean;
  // compactEl is where the header draws its one-line form.
  compactEl: HTMLElement | null;
  // headerRef is given to the full header, so Root sees when it scrolls away.
  headerRef(el: HTMLElement | null): void;
  // baseId prefixes the ids of the tabs and panels.
  baseId: string;
}

export const DetailContext = createContext<DetailState | null>(null);

export function useDetail(): DetailState {
  const ctx = useContext(DetailContext);
  if (!ctx) throw new Error('DetailPage parts must be inside <DetailPage.Root>');
  return ctx;
}
