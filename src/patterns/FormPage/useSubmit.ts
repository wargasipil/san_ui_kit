import { type FormEvent, type RefObject, useEffect, useRef, useState } from 'react';
import { notify } from '../../components/Toast';
import { useBusyAction } from '../../loading';
import { actionOf, afterSubmit, type FormPageIntent, intentOf } from './logic';

// useSubmit is FormPage.Root's save: it runs onSubmit once at a time
// (Loading rule 3: the fields, Cancel and the other save button are locked
// and the pressed one shows only a spinner), and afterwards:
// - onSubmit returned false (validation answers next to the fields): the
//   page goes to the first section with errors (focusFirstError);
// - it threw: the form unlocks and an error toast says what failed, with
//   "Try again" (Loading rule 6), unless onError is given;
// - it saved with "Save and add another": SaveBar's onSaveAndNew runs (the
//   app clears the form) and the page goes back to its first field.

export interface FormPageSubmitDetails {
  // data is the form's fields, read before they are locked.
  data: FormData;
  form: HTMLFormElement;
  // andNew: the save came from "Save and add another".
  andNew: boolean;
  // action is 'save', 'saveAndNew', or the value of the save bar's
  // secondaryAction when that button saved.
  action: string;
}

export interface SubmitOptions {
  onSubmit(details: FormPageSubmitDetails): unknown;
  onError?(error: unknown): void;
  failedTitle: string;
  focusFirstError(): boolean;
  saveAndNew: RefObject<(() => void) | undefined>;
  root: RefObject<HTMLElement | null>;
}

export function useSubmit({ onSubmit, onError, failedTitle, focusFirstError, saveAndNew, root }: SubmitOptions) {
  const [intent, setIntent] = useState<FormPageIntent>('save');
  const [after, setAfter] = useState<'errors' | 'top' | null>(null);
  const returned = useRef<unknown>(undefined);
  const action = useBusyAction(async (details: FormPageSubmitDetails) => {
    returned.current = await onSubmit(details);
  });

  // After the render that shows the answers (or the cleared form).
  useEffect(() => {
    if (!after) return;
    const frame = requestAnimationFrame(() => {
      if (after === 'errors') focusFirstError();
      else toFirstField(root.current);
      setAfter(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [after, focusFirstError, root]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const next = intentOf(submitter);
    setIntent(next);
    returned.current = undefined;
    const result = await action.run({ data: new FormData(form), form, andNew: next === 'saveAndNew', action: actionOf(submitter) });
    const outcome = afterSubmit(result, returned.current, next);
    if (outcome === 'invalid') setAfter('errors');
    else if (outcome === 'new') {
      saveAndNew.current?.();
      setAfter('top');
    } else if (outcome === 'failed' && result.status === 'failed') {
      if (onError) onError(result.error);
      else notify.failed({ title: failedTitle, error: result.error, onRetry: () => form.requestSubmit() });
    }
  };

  return { busy: action.busy, intent, submit };
}

// toFirstField scrolls back to the top of the form and focuses its first field.
function toFirstField(root: HTMLElement | null) {
  if (!root) return;
  if (root.scrollHeight > root.clientHeight && getComputedStyle(root).overflowY === 'auto') root.scrollTo({ top: 0 });
  else root.scrollIntoView({ block: 'start' });
  root.querySelector<HTMLElement>('input:not([type=hidden]):not(:disabled), select, textarea')?.focus();
}
