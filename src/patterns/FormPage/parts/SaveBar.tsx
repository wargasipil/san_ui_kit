import { Button, chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { useEffect } from 'react';
import { BusyButton } from '../../../components/BusyButton';
import { useFormPage } from '../context';
import { PhoneBar } from './PhoneBar';

export interface FormPageSaveBarProps extends HTMLChakraProps<'div'> {
  onCancel(): void;
  // onSaveAndNew shows "Save and add another": it saves like Save (the same
  // onSubmit, with andNew true) and, once saved, runs this (clear the form).
  onSaveAndNew?(): void;
  saveLabel?: string;
  saveAndNewLabel?: string;
  cancelLabel?: string;
}

// SaveBar ends the form. From `md` on it is stuck to the bottom of the page:
// on the left "Unsaved changes" while the form is dirty, on the right Cancel
// (quiet), "Save and add another" (outline, when onSaveAndNew is given) and
// Save (solid). On phones Cancel and Save move into the form's top bar and
// "Save and add another" is a full-width button at the end of the form.
// While the form saves, the pressed button shows only a spinner and the
// others are locked.
export function SaveBar({
  onCancel,
  onSaveAndNew,
  saveLabel,
  saveAndNewLabel,
  cancelLabel,
  css,
  ...rest
}: FormPageSaveBarProps) {
  const { busy, intent, dirty, layout, saveAndNew, texts, styles } = useFormPage();
  useEffect(() => {
    saveAndNew.current = onSaveAndNew;
  });
  const labels = {
    save: saveLabel ?? texts.text('save'),
    saveAndNew: saveAndNewLabel ?? texts.text('saveAndNew'),
    cancel: cancelLabel ?? texts.text('cancel'),
  };
  const andNewButton = onSaveAndNew && (
    <BusyButton
      type="submit"
      variant="outline"
      css={layout === 'phone' ? styles.saveAndNew : undefined}
      busy={busy && intent === 'saveAndNew'}
      busyLabel={texts.text('saving')}
      data-intent="saveAndNew"
      data-testid="form-page-save-and-new"
    >
      {labels.saveAndNew}
    </BusyButton>
  );

  if (layout === 'phone') {
    return (
      <>
        <PhoneBar onCancel={onCancel} cancelLabel={labels.cancel} saveLabel={labels.save} />
        {andNewButton}
      </>
    );
  }
  return (
    <chakra.div css={[styles.saveBar, css]} data-testid="form-page-save-bar" {...rest}>
      <chakra.span css={styles.status} role="status" data-testid="form-page-status">
        {dirty ? texts.text('dirty') : ''}
      </chakra.span>
      <chakra.div css={styles.saveActions}>
        <Button variant="ghost" onClick={onCancel} data-testid="form-page-cancel">
          {labels.cancel}
        </Button>
        {andNewButton}
        <BusyButton
          type="submit"
          colorPalette="brand"
          busy={busy && intent === 'save'}
          busyLabel={texts.text('saving')}
          data-intent="save"
          data-testid="form-page-save"
        >
          {labels.save}
        </BusyButton>
      </chakra.div>
    </chakra.div>
  );
}
