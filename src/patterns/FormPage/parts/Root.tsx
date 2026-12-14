import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type Ref, useRef } from 'react';
import { useIsPhone } from '../../../dates/hooks';
import { useTexts } from '../../../i18n/context';
import { FormBusyContext } from '../../../loading';
import { useSlotStyles } from '../../../theme/recipe';
import { FormPageContext, type FormPageState } from '../context';
import type { formPageRecipe } from '../FormPage.recipe';
import { type FormPageFullScreen, formPageLayout } from '../logic';
import { formPageTexts, type FormPageTranslations } from '../texts';
import { useSections } from '../useSections';
import { type FormPageSubmitDetails, useSubmit } from '../useSubmit';

export interface FormPageRootProps extends Omit<HTMLChakraProps<'form'>, 'onSubmit' | 'onError' | 'title'> {
  // title says what is made or changed ("Add medicine"); phones show it in
  // the form's top bar (desktop pages show their own page header).
  title: string;
  // onSubmit may return a promise; return (or resolve to) false when fields
  // need answers: the page then goes to the first section with errors.
  onSubmit(details: FormPageSubmitDetails): unknown;
  // onError replaces the error toast of a rejected onSubmit.
  onError?(error: unknown): void;
  // failedTitle is the error toast's title (default "Could not save").
  failedTitle?: string;
  // busy locks the form from the outside too (a save the app runs itself).
  busy?: boolean;
  // dirty shows "Unsaved changes" in the save bar.
  dirty?: boolean;
  // fullScreen: 'auto' (default) is the full-screen phone form below `md` only.
  fullScreen?: FormPageFullScreen;
  translations?: FormPageTranslations;
  ref?: Ref<HTMLFormElement>;
}

// Root is the <form> of the page: it holds the sections' list, the save
// (useSubmit) and the layout, and locks every field and button inside it
// while it saves (one native <fieldset disabled>).
export function Root({
  title,
  onSubmit,
  onError,
  failedTitle,
  busy: busyProp = false,
  dirty = false,
  fullScreen = 'auto',
  translations,
  children,
  css,
  ref,
  ...rest
}: FormPageRootProps) {
  const texts = useTexts(formPageTexts, translations);
  const layout = formPageLayout(fullScreen, useIsPhone());
  const styles = useSlotStyles<typeof formPageRecipe>('sanFormPage', { layout });
  const root = useRef<HTMLFormElement | null>(null);
  const saveAndNew = useRef<(() => void) | undefined>(undefined);
  const list = useSections(layout, root);
  const save = useSubmit({
    onSubmit,
    onError,
    failedTitle: failedTitle ?? texts.text('failed'),
    focusFirstError: list.focusFirstError,
    saveAndNew,
    root,
  });
  const busy = busyProp || save.busy;

  const state: FormPageState = { ...list, busy, intent: save.intent, dirty, layout, title, saveAndNew, texts, styles };

  const setForm = (el: HTMLFormElement | null) => {
    root.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };

  return (
    <FormBusyContext.Provider value={busy}>
      <FormPageContext.Provider value={state}>
        <chakra.form
          ref={setForm}
          onSubmit={save.submit}
          noValidate
          aria-busy={busy || undefined}
          data-busy={busy ? '' : undefined}
          data-layout={layout}
          data-testid="form-page"
          css={[styles.root, css]}
          {...rest}
        >
          <chakra.fieldset disabled={busy} css={styles.fields} data-testid="form-page-fields">
            {/* Enter in a field saves with Save, not with the first visible submit button. */}
            <button type="submit" data-intent="save" hidden tabIndex={-1} aria-hidden="true" />
            <chakra.div css={styles.layout}>{children}</chakra.div>
          </chakra.fieldset>
        </chakra.form>
      </FormPageContext.Provider>
    </FormBusyContext.Provider>
  );
}
