import { createContext, type RefObject, useContext } from 'react';
import type { Texts } from '../../i18n/context';
import type { useSlotStyles } from '../../theme/recipe';
import type { formPageRecipe } from './FormPage.recipe';
import type { FormPageIntent, FormPageLayout, FormPageSection } from './logic';
import type { FormPageTextName } from './texts';

// The state FormPage.Root shares with its parts.

export type FormPageStyles = ReturnType<typeof useSlotStyles<typeof formPageRecipe>>;

export interface FormPageState {
  // sections is every FormPage.Section, in page order.
  sections: readonly FormPageSection[];
  register(section: FormPageSection, el: HTMLElement | null): void;
  unregister(id: string): void;
  // active is the section the reader is at; goTo scrolls to a section.
  active: string | undefined;
  goTo(id: string): void;
  busy: boolean;
  // intent is the button that started the save running now.
  intent: FormPageIntent;
  dirty: boolean;
  layout: FormPageLayout;
  title: string;
  // saveAndNew holds SaveBar's onSaveAndNew, run after a save it started.
  saveAndNew: RefObject<(() => void) | undefined>;
  texts: Texts<FormPageTextName>;
  styles: FormPageStyles;
}

export const FormPageContext = createContext<FormPageState | null>(null);

// useFormPage gives a part (or the app's own piece inside the form) the
// page's state: its sections, the one in view, busy and dirty.
export function useFormPage(): FormPageState {
  const ctx = useContext(FormPageContext);
  if (!ctx) throw new Error('FormPage parts must be inside <FormPage.Root>');
  return ctx;
}
