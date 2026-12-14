import { Button, chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { useEffect } from 'react';
import { BusyButton } from '../../../components/BusyButton';
import { useFormPage } from '../context';
import { formPagePhoneButtons } from '../logic';
import { PhoneActions } from './PhoneActions';
import { PhoneBar } from './PhoneBar';
import { Summary, type FormPageSummary } from './Summary';

export interface FormPageSaveBarProps extends HTMLChakraProps<'div'> {
  onCancel(): void;
  // onSaveAndNew shows "Save and add another": it saves like Save (the same
  // onSubmit, with andNew true) and, once saved, runs this (clear the form).
  onSaveAndNew?(): void;
  saveLabel?: string;
  saveAndNewLabel?: string;
  cancelLabel?: string;
  // secondaryAction adds another way to save ("Save draft", "Save" next to
  // "Save and send"): an outline button before Save; onSubmit's `action`
  // is its value. On phones it is the left button of the bottom bar.
  secondaryAction?: FormPageSecondaryAction;
  // summary is one line that sums up the form (a total): next to the
  // "Unsaved changes" status from `md` on, above the buttons on phones.
  summary?: FormPageSummary;
}

export interface FormPageSecondaryAction {
  value: string;
  label: string;
}

// SaveBar ends the form. From `md` on it is stuck to the bottom of the page:
// on the left the summary and "Unsaved changes" while the form is dirty, on
// the right Cancel (quiet), "Save and add another" (outline, when
// onSaveAndNew is given), the secondaryAction (outline) and Save (solid).
// On phones (rule 4) the back arrow of the form's top bar cancels, and a bar
// stuck to the bottom holds the summary and at most two buttons: the
// secondaryAction, else "Save and add another", on the left and Save on the
// right (Save alone takes the whole width). With both, "Save and add another"
// is a full-width button at the end of the form. While the form saves, the
// pressed button shows only a spinner and the others are locked.
export function SaveBar({
  onCancel,
  onSaveAndNew,
  saveLabel,
  saveAndNewLabel,
  cancelLabel,
  secondaryAction,
  summary,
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
      busy={busy && intent === 'saveAndNew'}
      busyLabel={texts.text('saving')}
      data-intent="saveAndNew"
      data-testid="form-page-save-and-new"
    >
      {labels.saveAndNew}
    </BusyButton>
  );
  const secondaryButton = secondaryAction && (
    <BusyButton
      type="submit"
      variant="outline"
      busy={busy && intent === 'secondary'}
      busyLabel={texts.text('saving')}
      data-intent="secondary"
      data-action={secondaryAction.value}
      data-testid="form-page-secondary"
    >
      {secondaryAction.label}
    </BusyButton>
  );
  const saveButton = (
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
  );

  if (layout === 'phone') {
    const place = formPagePhoneButtons(!!secondaryButton, !!andNewButton);
    return (
      <>
        <PhoneBar onCancel={onCancel} cancelLabel={labels.cancel} />
        {place.end === 'saveAndNew' && <chakra.div css={styles.saveAndNew}>{andNewButton}</chakra.div>}
        <PhoneActions summary={summary && <Summary summary={summary} />}>
          {place.left === 'secondary' && secondaryButton}
          {place.left === 'saveAndNew' && andNewButton}
          {saveButton}
        </PhoneActions>
      </>
    );
  }
  return (
    <chakra.div css={[styles.saveBar, css]} data-testid="form-page-save-bar" {...rest}>
      {summary && <Summary summary={summary} />}
      <chakra.span css={styles.status} role="status" data-testid="form-page-status">
        {dirty ? texts.text('dirty') : ''}
      </chakra.span>
      <chakra.div css={styles.saveActions}>
        <Button variant="ghost" onClick={onCancel} data-testid="form-page-cancel">
          {labels.cancel}
        </Button>
        {andNewButton}
        {secondaryButton}
        {saveButton}
      </chakra.div>
    </chakra.div>
  );
}
