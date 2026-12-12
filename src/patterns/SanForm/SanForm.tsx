import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { FormEvent, Ref } from 'react';
import { notify } from '../../components/Toast';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { FormBusyContext, useBusyAction } from '../../loading';
import { useSlotStyles } from '../../theme/recipe';
import type { sanFormRecipe } from './SanForm.recipe';

// SanForm is a form that locks itself while it submits (guidelines section 6,
// "Loading", rules 3 and 6). Its onSubmit may return a promise; while it
// runs, every field and button inside is disabled (one native <fieldset
// disabled>), its BusyButton type="submit" shows the spinner, and a second
// submit is ignored. When the promise rejects, the form unlocks and an error
// toast says what failed, with the error's code and "Try again" (which
// submits again). Its looks are the `sanForm` slot recipe.
//
//   <SanForm onSubmit={async ({ data }) => save(data.get('name'))}>
//     <Field.Root required> <Field.Label>Name</Field.Label> <Input name="name" /> </Field.Root>
//     <Button variant="outline" onClick={cancel}>Cancel</Button>
//     <BusyButton type="submit" busyLabel="Saving">Save</BusyButton>
//   </SanForm>
//
// Validation answers (a required field, a wrong password) belong next to the
// field, not in a toast: show them in the form and resolve; reject only when
// the request itself failed.

export const sanFormTexts = { failed: 'form.failed' } as const satisfies Record<string, KitKey>;
export type SanFormTranslations = Translations<keyof typeof sanFormTexts>;

export interface SanFormSubmitDetails {
  // data is the form's fields, read before they are locked.
  data: FormData;
  form: HTMLFormElement;
}

export interface SanFormProps extends Omit<HTMLChakraProps<'form'>, 'onSubmit' | 'onError'> {
  onSubmit(details: SanFormSubmitDetails): unknown;
  // onError replaces the error toast of a rejected onSubmit.
  onError?(error: unknown): void;
  // failedTitle is the error toast's title (default "Could not save").
  failedTitle?: string;
  translations?: SanFormTranslations;
  ref?: Ref<HTMLFormElement>;
}

export function SanForm({ onSubmit, onError, failedTitle, translations, children, css, ref, ...rest }: SanFormProps) {
  const texts = useTexts(sanFormTexts, translations);
  const styles = useSlotStyles<typeof sanFormRecipe>('sanForm');
  const action = useBusyAction((details: SanFormSubmitDetails) => onSubmit(details));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const result = await action.run({ data: new FormData(form), form });
    if (result.status !== 'failed') return;
    if (onError) onError(result.error);
    else notify.failed({ title: failedTitle ?? texts.text('failed'), error: result.error, onRetry: () => form.requestSubmit() });
  };

  return (
    <FormBusyContext.Provider value={action.busy}>
      <chakra.form
        ref={ref}
        onSubmit={submit}
        aria-busy={action.busy || undefined}
        data-busy={action.busy ? '' : undefined}
        css={[styles.form, css]}
        {...rest}
      >
        <chakra.fieldset disabled={action.busy} css={styles.fieldset} data-testid="san-form-fields">
          {children}
        </chakra.fieldset>
      </chakra.form>
    </FormBusyContext.Provider>
  );
}
