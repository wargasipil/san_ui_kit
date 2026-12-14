import { createContext, useContext } from 'react';
import type { Texts } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import type { settingsPageRecipe } from './SettingsPage.recipe';
import type { SettingsPageTextName } from './texts';

// What the SettingsPage parts share. Card, Row and UnsavedBar also work
// without Root (a one-column page of cards, like a profile page), so each
// part reads the recipe itself; Root only passes its texts down.

export interface SettingsState {
  texts: Texts<SettingsPageTextName>;
}

export const SettingsContext = createContext<SettingsState | null>(null);

export function useSettingsState(): SettingsState | null {
  return useContext(SettingsContext);
}

// useSettingsStyles gives every slot of the `sanSettingsPage` recipe.
export function useSettingsStyles() {
  return useSlotStyles<typeof settingsPageRecipe>('sanSettingsPage');
}
