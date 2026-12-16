import { AppShell, FormPage, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import type { Agreement } from '../buying';
import { type AgrErrors, type AgrForm, checkForm, headErrors, lineErrors } from '../form';
import type { AgrPageKey } from '../messages';
import { HeadSection } from './HeadSection';
import { LinesSection } from './LinesSection';

export interface FormViewProps {
  start: AgrForm;
  // editing is the agreement's number when the form changes one.
  editing?: string;
  list: readonly Agreement[];
  onCancel(): void;
  onSave(form: AgrForm): Promise<void>;
}

// conflictsOnly keeps a line's conflict (known as soon as the line is there)
// and leaves the empty fields for after Save.
const conflictsOnly = (e: AgrErrors): AgrErrors => ({
  lines: Object.fromEntries(
    Object.entries(e.lines)
      .filter(([, l]) => l.conflict)
      .map(([k, l]) => [k, { conflict: l.conflict }]),
  ),
});

// FormView is "New agreement" (and Edit, Renew), a form on its own page
// (FormPage) like Create PO: the supplier and the dates, then the medicines
// a search or a scan adds, each with its unit and agreed price. A medicine
// and unit twice, in the form or against an agreement of the supplier whose
// dates overlap, is blocked with the reason under the line. The save bar has
// Cancel and the solid Save, with the number of medicines as its summary.
export function FormView({ start, editing, list, onCancel, onSave }: FormViewProps) {
  const { t, n } = useT<AgrPageKey>();
  const [form, setForm] = useState<AgrForm>(start);
  const [submitted, setSubmitted] = useState(false);
  const [dirty, setDirty] = useState(false);
  const all = useMemo(() => checkForm(form, list), [form, list]);
  const errors = submitted ? all : conflictsOnly(all);
  const title = editing ? t('agr.editTitle', { id: editing }) : t('agr.formTitle');
  const change = (f: AgrForm) => {
    setForm(f);
    setDirty(true);
  };
  return (
    <AppShell.Page width="detail" back={{ onClick: onCancel }} bottomBar={false}>
      <PageHeader.Root>
        <PageHeader.Back
          onClick={(e) => {
            e.preventDefault();
            onCancel();
          }}
        >
          {t('agr.back')}
        </PageHeader.Back>
        <PageHeader.Title>{title}</PageHeader.Title>
      </PageHeader.Root>
      <FormPage.Root
        title={title}
        dirty={dirty}
        onSubmit={async () => {
          setSubmitted(true);
          if (headErrors(all) + lineErrors(all) > 0) return false;
          await onSave(form);
        }}
        data-testid="agr-form"
      >
        <HeadSection form={form} errors={errors} onChange={change} />
        <LinesSection form={form} errors={errors} list={list} onChange={change} />
        <FormPage.SaveBar
          onCancel={onCancel}
          cancelLabel={t('agr.cancelForm')}
          saveLabel={t('agr.save')}
          summary={{ label: n('agr.summary', form.lines.length) }}
        />
      </FormPage.Root>
    </AppShell.Page>
  );
}
