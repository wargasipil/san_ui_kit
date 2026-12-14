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
// form with a back arrow (Cancel) and the title in its top bar, the sections
// as chips, and the save buttons in a bar stuck to the bottom.
export type FormPageLayout = 'page' | 'phone';
export type FormPageFullScreen = 'auto' | boolean;

export function formPageLayout(fullScreen: FormPageFullScreen, isPhone: boolean): FormPageLayout {
  if (fullScreen === 'auto') return isPhone ? 'phone' : 'page';
  return fullScreen ? 'phone' : 'page';
}

// FormPagePhoneButtons says where the extra save buttons go on phones. The
// bottom bar holds at most two buttons: `left` is the outline one next to
// Save (the secondary action, else "Save and add another"), or null when
// Save is alone (full width); `end` is the button left over, a full-width
// outline button at the end of the form ("Save and add another" when both
// are given).
export interface FormPagePhoneButtons {
  left: 'secondary' | 'saveAndNew' | null;
  end: 'saveAndNew' | null;
}

export function formPagePhoneButtons(secondary: boolean, saveAndNew: boolean): FormPagePhoneButtons {
  if (secondary) return { left: 'secondary', end: saveAndNew ? 'saveAndNew' : null };
  return { left: saveAndNew ? 'saveAndNew' : null, end: null };
}

// FormPageIntent says which button saved: Save, "Save and add another", or
// the save bar's secondary action ("Save draft").
export type FormPageIntent = 'save' | 'saveAndNew' | 'secondary';

// intentOf reads it from the button that submitted the form (its data-intent).
export function intentOf(submitter: Element | null | undefined): FormPageIntent {
  const intent = submitter?.getAttribute('data-intent');
  return intent === 'saveAndNew' || intent === 'secondary' ? intent : 'save';
}

// actionOf is the onSubmit `action` of that button: the secondary action's
// value (its data-action), else 'save' or 'saveAndNew'.
export function actionOf(submitter: Element | null | undefined): string {
  const intent = intentOf(submitter);
  return intent === 'secondary' ? (submitter?.getAttribute('data-action') ?? 'secondary') : intent;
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
