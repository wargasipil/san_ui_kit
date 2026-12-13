import { chakra, CloseButton, Dialog, type HTMLChakraProps, Portal, useControllableState } from '@chakra-ui/react';
import { type FormEvent, type ReactNode, type Ref, useRef } from 'react';
import { notify } from '../../components/Toast';
import { useIsPhone } from '../../dates/hooks';
import { useTexts } from '../../i18n/context';
import { FormBusyContext, useBusyAction } from '../../loading';
import { useSlotStyles } from '../../theme/recipe';
import type { formDialogRecipe } from './FormDialog.recipe';
import { canDismiss, closesAfterSubmit, firstField, type FormDialogFullScreen, formDialogLayout } from './logic';
import { FormDialogFooter } from './parts/Footer';
import { FormDialogPhoneBar } from './parts/PhoneBar';
import { formDialogTexts, type FormDialogTranslations } from './texts';

// FormDialog is a small form in a dialog (guidelines section 6, "Creating
// things"): the title says what is made, the fields, then Cancel (quiet) and
// Save (solid). Below `md` it is a full-screen form with Cancel, the title
// and Save in its top bar. While onSubmit runs, Save shows only a spinner and
// the fields, Cancel, Escape and the close button are locked ("Loading", rule
// 3); when it rejects, the form unlocks and an error toast says what failed,
// with "Try again" (rule 6). Its looks are Chakra's Dialog plus the
// `sanFormDialog` slot recipe.
//
//   <FormDialog open={open} onOpenChange={({ open }) => setOpen(open)} title="Add manufacturer"
//     onSubmit={async ({ data }) => { if (!valid(data)) return false; await save(data); }}>
//     <Field.Root required> <Field.Label>Name</Field.Label> <Input name="name" /> </Field.Root>
//   </FormDialog>
//
// onSubmit returns false to keep the dialog open: validation answers (a
// required field) show next to their field, not in a toast. Otherwise the
// dialog closes when onSubmit resolves; the app then opens the new thing's
// page (rule 2).

export interface FormDialogSubmitDetails {
  // data is the form's fields, read before they are locked.
  data: FormData;
  form: HTMLFormElement;
}

export interface FormDialogProps extends Omit<HTMLChakraProps<'form'>, 'onSubmit' | 'onError' | 'title'> {
  // open / defaultOpen / onOpenChange: controlled or not, as Chakra's Dialog.
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?(details: { open: boolean }): void;
  // title says what is made or changed ("Add manufacturer").
  title: ReactNode;
  // description is one muted line under the title (on phones, above the fields).
  description?: ReactNode;
  saveLabel?: string;
  cancelLabel?: string;
  // onSubmit may return a promise; return (or resolve to) false to stay open.
  onSubmit(details: FormDialogSubmitDetails): unknown;
  // onError replaces the error toast of a rejected onSubmit.
  onError?(error: unknown): void;
  // failedTitle is the error toast's title (default "Could not save").
  failedTitle?: string;
  // size of the window from `md` on (default 'md').
  size?: 'sm' | 'md' | 'lg';
  // fullScreen: 'auto' (default) is full screen below `md` only.
  fullScreen?: FormDialogFullScreen;
  // initialFocusEl picks the field focus starts on; default the first field.
  initialFocusEl?(): HTMLElement | null;
  children?: ReactNode;
  translations?: FormDialogTranslations;
  ref?: Ref<HTMLFormElement>;
}

export function FormDialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  saveLabel,
  cancelLabel,
  onSubmit,
  onError,
  failedTitle,
  size = 'md',
  fullScreen = 'auto',
  initialFocusEl,
  children,
  translations,
  css,
  ref,
  ...rest
}: FormDialogProps) {
  const texts = useTexts(formDialogTexts, translations);
  const layout = formDialogLayout(fullScreen, useIsPhone());
  const sheet = layout === 'sheet';
  const styles = useSlotStyles<typeof formDialogRecipe>('sanFormDialog', { layout });
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: (next) => onOpenChange?.({ open: next }),
  });
  const formRef = useRef<HTMLFormElement | null>(null);
  const returned = useRef<unknown>(undefined);
  const action = useBusyAction(async (details: FormDialogSubmitDetails) => {
    returned.current = await onSubmit(details);
  });
  const busy = action.busy;
  const labels = {
    cancelLabel: cancelLabel ?? texts.text('cancel'),
    saveLabel: saveLabel ?? texts.text('save'),
    savingLabel: texts.text('saving'),
    busy,
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    returned.current = undefined;
    const result = await action.run({ data: new FormData(form), form });
    if (closesAfterSubmit(result, returned.current)) setOpen(false);
    else if (result.status === 'failed') {
      if (onError) onError(result.error);
      else notify.failed({ title: failedTitle ?? texts.text('failed'), error: result.error, onRetry: () => form.requestSubmit() });
    }
  };

  const setForm = (el: HTMLFormElement | null) => {
    formRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(e) => canDismiss(busy) && setOpen(e.open)}
      placement="center"
      size={sheet ? 'full' : size}
      scrollBehavior="inside"
      motionPreset={sheet ? 'slide-in-bottom' : 'scale'}
      closeOnInteractOutside={canDismiss(busy)}
      closeOnEscape={canDismiss(busy)}
      initialFocusEl={initialFocusEl ?? (() => firstField(formRef.current))}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content data-testid="form-dialog" data-layout={layout}>
            <FormBusyContext.Provider value={busy}>
              <chakra.form
                ref={setForm}
                onSubmit={submit}
                noValidate
                aria-busy={busy || undefined}
                data-busy={busy ? '' : undefined}
                css={[styles.form, css]}
                {...rest}
              >
                {sheet ? (
                  <FormDialogPhoneBar title={title} styles={styles} {...labels} />
                ) : (
                  <Dialog.Header css={styles.header}>
                    <Dialog.Title>{title}</Dialog.Title>
                    {description && <Dialog.Description css={styles.description}>{description}</Dialog.Description>}
                  </Dialog.Header>
                )}
                <Dialog.Body css={styles.body}>
                  {sheet && description && (
                    <Dialog.Description css={styles.description} mb="4">
                      {description}
                    </Dialog.Description>
                  )}
                  <chakra.fieldset disabled={busy} css={styles.fields} data-testid="form-dialog-fields">
                    {children}
                  </chakra.fieldset>
                </Dialog.Body>
                {!sheet && <FormDialogFooter css={styles.footer} {...labels} />}
              </chakra.form>
            </FormBusyContext.Provider>
            {!sheet && (
              <Dialog.CloseTrigger asChild disabled={busy}>
                <CloseButton size="sm" aria-label={texts.text('close')} />
              </Dialog.CloseTrigger>
            )}
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
