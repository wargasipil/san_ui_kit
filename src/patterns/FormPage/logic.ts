import type { BusyResult } from '../../loading';

// The plain logic of FormPage (guidelines section 6, "Creating things",
// rule 5): the registry of its sections, their error counts, which section
// the reader is at, and the page's layout. No React here, so it is tested
// without a browser.

// FormPageSection is what a FormPage.Section tells the page about itself,
// for the section list (FormPage.Nav).
export interface FormPageSection {
  id: string;
  title: string;
  optional: boolean;
  // errors is how many fields of the section need an answer (0 = none).
  errors: number;
}

// upsertSection adds a section or updates it in place. It returns the same
// list when nothing changed, so a React state update can be skipped.
export function upsertSection(list: readonly FormPageSection[], next: FormPageSection): readonly FormPageSection[] {
  const i = list.findIndex((s) => s.id === next.id);
  if (i < 0) return [...list, next];
  const old = list[i];
  if (old.title === next.title && old.optional === next.optional && old.errors === next.errors) return list;
  return list.map((s, j) => (j === i ? next : s));
}

export function removeSection(list: readonly FormPageSection[], id: string): readonly FormPageSection[] {
  return list.some((s) => s.id === id) ? list.filter((s) => s.id !== id) : list;
}

// orderSections puts the sections in page order; `before(a, b)` says
// whether section a comes before b on the page (DOM order), so a section
// shown later (a condition turned on) still takes its own place.
export function orderSections(
  list: readonly FormPageSection[],
  before: (a: string, b: string) => boolean,
): readonly FormPageSection[] {
  const sorted = [...list].sort((a, b) => (a.id === b.id ? 0 : before(a.id, b.id) ? -1 : 1));
  return sorted.every((s, i) => s === list[i]) ? list : sorted;
}

// errorTotal is how many answers the whole form waits for.
export function errorTotal(list: readonly FormPageSection[]): number {
  return list.reduce((n, s) => n + Math.max(0, s.errors), 0);
}

// firstErrorSection is the first section, in page order, with errors: the
// one a failed save scrolls to.
export function firstErrorSection(list: readonly FormPageSection[]): string | undefined {
  return list.find((s) => s.errors > 0)?.id;
}

// pickActive is the section the reader is at: the first one (in page order)
// in the reading band of the screen; when none is (between two long
// sections), the one before stays; at the very bottom, the last one.
export function pickActive(
  order: readonly string[],
  visible: ReadonlySet<string>,
  current: string | undefined,
  atBottom = false,
): string | undefined {
  if (atBottom && order.length > 0) return order[order.length - 1];
  return order.find((id) => visible.has(id)) ?? (current && order.includes(current) ? current : order[0]);
}

// FormPageLayout: 'page' is the long page with the section list on the left
// and the save bar at the bottom (from `md` on); 'phone' is the full-screen
// form with Cancel and Save in its top bar and the sections as chips.
export type FormPageLayout = 'page' | 'phone';
export type FormPageFullScreen = 'auto' | boolean;

export function formPageLayout(fullScreen: FormPageFullScreen, isPhone: boolean): FormPageLayout {
  if (fullScreen === 'auto') return isPhone ? 'phone' : 'page';
  return fullScreen ? 'phone' : 'page';
}

// FormPageIntent says which button saved: Save, or "Save and add another".
export type FormPageIntent = 'save' | 'saveAndNew';

// intentOf reads it from the button that submitted the form (its data-intent).
export function intentOf(submitter: Element | null | undefined): FormPageIntent {
  return submitter?.getAttribute('data-intent') === 'saveAndNew' ? 'saveAndNew' : 'save';
}

// afterSubmit says what the page does once onSubmit has run: 'invalid'
// (it returned false: scroll to the first section with errors), 'new'
// (saved with "Save and add another": the app clears the form), 'saved',
// or 'failed' (it threw: unlock and show the error toast); 'none' when a
// second submit was ignored.
export type FormPageOutcome = 'invalid' | 'new' | 'saved' | 'failed' | 'none';

export function afterSubmit(result: BusyResult, returned: unknown, intent: FormPageIntent): FormPageOutcome {
  if (result.status === 'failed') return 'failed';
  if (result.status === 'skipped') return 'none';
  if (returned === false) return 'invalid';
  return intent === 'saveAndNew' ? 'new' : 'saved';
}
