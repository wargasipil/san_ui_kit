import { Button, type ButtonProps } from '@chakra-ui/react';
import type { MouseEvent, Ref } from 'react';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { useBusyAction, useFormBusy, useLoadingState } from '../../loading';
import { useRecipeStyles } from '../../theme/recipe';
import type { busyButtonRecipe } from './BusyButton.recipe';

// BusyButton is a button that runs a request (guidelines section 6,
// "Loading", rule 3): while it runs the button is disabled at once and,
// after 300 ms, shows only a spinner, keeping its width. Screen readers get
// aria-busy and, while the spinner shows, the action's name ("Saving"). Its looks are Chakra's Button
// plus the `sanBusyButton` recipe.
//
//   <BusyButton onClick={save} busyLabel="Saving">Save</BusyButton>   busy until save() settles
//   <BusyButton busy={deleting}>Delete</BusyButton>                   busy from the app
//   <SanForm onSubmit={save}> ... <BusyButton type="submit">Save</BusyButton></SanForm>
//
// A second click while busy does nothing, so a request is never sent twice.
// A submit button inside SanForm is busy while the form submits.

export const busyButtonTexts = { label: 'busy.label' } as const satisfies Record<string, KitKey>;
export type BusyButtonTranslations = Translations<keyof typeof busyButtonTexts>;

export interface BusyButtonProps extends Omit<ButtonProps, 'loading' | 'loadingText' | 'onClick' | 'onError'> {
  // busy makes the button busy from the outside; without it the button is
  // busy while its onClick's promise runs (or while its SanForm submits).
  busy?: boolean;
  // busyLabel is spoken while busy; default the button's text, else "Working".
  busyLabel?: string;
  // onClick may return a promise: the button stays busy until it settles.
  onClick?(event: MouseEvent<HTMLButtonElement>): unknown;
  // onError gets a rejection of onClick; without it the rejection is rethrown.
  onError?(error: unknown): void;
  translations?: BusyButtonTranslations;
  ref?: Ref<HTMLButtonElement>;
}

export function BusyButton({
  busy: busyProp,
  busyLabel,
  onClick,
  onError,
  type = 'button',
  disabled,
  children,
  translations,
  css,
  ...rest
}: BusyButtonProps) {
  const texts = useTexts(busyButtonTexts, translations);
  const styles = useRecipeStyles<typeof busyButtonRecipe>('sanBusyButton');
  const formBusy = useFormBusy();
  const action = useBusyAction(onClick);
  const busy = busyProp ?? (action.busy || (type === 'submit' && formBusy));
  const spinner = useLoadingState(busy);
  const label = busyLabel ?? (typeof children === 'string' ? children : texts.text('label'));
  const click = onClick
    ? async (event: MouseEvent<HTMLButtonElement>) => {
        const result = await action.run(event);
        if (result.status !== 'failed') return;
        if (onError) onError(result.error);
        else throw result.error;
      }
    : undefined;
  return (
    <Button
      type={type}
      loading={spinner.show}
      disabled={busy || disabled}
      aria-busy={busy || undefined}
      // While the spinner hides the text, the action's name is the label.
      aria-label={spinner.show ? label : undefined}
      data-busy={busy ? '' : undefined}
      onClick={click}
      css={[styles, css]}
      {...rest}
    >
      {children}
    </Button>
  );
}
