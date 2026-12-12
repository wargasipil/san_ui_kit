import { type RefObject, useEffect, useRef } from 'react';
import { useFormBusy } from '../../loading';

// Moving the focus to a form's error (docs/guidelines.md, section 8): after a
// failed submit the focus goes to the first field marked invalid, else to the
// form's alert, so keyboard and screen reader users land on what to fix.

const invalidField = '[aria-invalid="true"]:not(:disabled)';

// focusFirstError focuses the first invalid field in the form around `from`
// (or in its parent when it is not inside a form); without one it focuses
// `fallback`. It returns what got the focus.
export function focusFirstError(from: HTMLElement, fallback?: HTMLElement | null): HTMLElement | null {
  const scope = from.closest('form') ?? from.parentElement;
  const target = scope?.querySelector<HTMLElement>(invalidField) ?? fallback ?? null;
  target?.focus();
  return target;
}

// useErrorFocus moves the focus (focusFirstError) each time `errorKey`
// changes to a non-empty value, and again when a submit of the form around
// `ref` ends while the error still shows. While the form is busy its fields
// are disabled, so the focus waits until it unlocks.
export function useErrorFocus(
  ref: RefObject<HTMLElement | null>,
  errorKey: string | undefined,
  fallbackToRef: boolean,
): void {
  const busy = useFormBusy();
  const state = useRef({ key: undefined as string | undefined, busy: false, pending: false });
  useEffect(() => {
    const s = state.current;
    if (errorKey !== s.key) s.pending = !!errorKey;
    if (s.busy && !busy && errorKey) s.pending = true;
    s.key = errorKey;
    s.busy = busy;
    const el = ref.current;
    if (!s.pending || busy || !el) return;
    s.pending = false;
    focusFirstError(el, fallbackToRef ? el : null);
  });
}
