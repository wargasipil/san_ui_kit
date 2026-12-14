import type { BusyResult } from '../../loading';

// The plain logic of FormDialog (guidelines section 6, "Creating things" and
// "Loading"), kept apart so it is tested without a browser.

// FormDialogLayout: 'dialog' is the window in the middle of the page (from
// `md` on); 'sheet' is the full-screen form of phones: a back arrow (Cancel)
// and the title in its top bar, the save buttons in a bottom bar (rule 4).
export type FormDialogLayout = 'dialog' | 'sheet';

// FormDialogFullScreen: 'auto' is a sheet below `md` only; true and false
// force one layout (a story or an app that knows better).
export type FormDialogFullScreen = 'auto' | boolean;

export function formDialogLayout(fullScreen: FormDialogFullScreen, isPhone: boolean): FormDialogLayout {
  if (fullScreen === 'auto') return isPhone ? 'sheet' : 'dialog';
  return fullScreen ? 'sheet' : 'dialog';
}

// canDismiss: while the form submits, Escape, a click outside, the close
// button and Cancel do nothing (Loading rule 3: the form is locked).
export function canDismiss(busy: boolean): boolean {
  return !busy;
}

// closesAfterSubmit: the dialog closes when onSubmit finished and did not
// return false. false means "a field has a validation answer": the dialog
// stays open with the answer next to the field. A failed or skipped submit
// keeps it open too (a failed one unlocks and shows the error toast).
export function closesAfterSubmit(result: BusyResult, returned: unknown): boolean {
  return result.status === 'done' && returned !== false;
}

// firstField is the field focus starts on: the first enabled input, select
// or textarea of the form (not the Cancel button of the phone's top bar).
export function firstField(form: ParentNode | null): HTMLElement | null {
  return form?.querySelector<HTMLElement>('input:not([type=hidden]):not(:disabled), select, textarea') ?? null;
}
