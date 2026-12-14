import { AppShell, FormPage, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { checkForm, errorCount, formTotal, type PoErrors, type PoForm } from '../form';
import type { PoKey } from '../messages';
import { money } from '../words';
import { LinesSection } from './LinesSection';
import { OrderSection } from './OrderSection';

export interface FormViewProps {
  start: PoForm;
  // editing is the number of the draft being changed; a new PO without it.
  editing?: string;
  onCancel(): void;
  // onSave saves the PO; send: it goes to the supplier at once.
  onSave(form: PoForm, send: boolean): Promise<void>;
}

// FormView is Create PO, a big form on its own page (FormPage): the
// supplier, the warehouse and the date, then the medicines with their lines.
// The save bar has Cancel, Save draft (outline, the secondary action) and
// the solid Save & send, with the total ("Total 3 medicines", the money) as
// its summary. Duplicate and Edit open it filled.
export function FormView({ start, editing, onCancel, onSave }: FormViewProps) {
  const { t, n, lang } = useT<PoKey>();
  const [form, setForm] = useState<PoForm>(start);
  const [errors, setErrors] = useState<PoErrors>({ lines: {} });
  const [dirty, setDirty] = useState(false);
  const title = editing ? t('po.editTitle', { no: editing }) : t('po.formTitle');
  const change = (f: PoForm) => {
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
          {t('po.back')}
        </PageHeader.Back>
        <PageHeader.Title>{title}</PageHeader.Title>
      </PageHeader.Root>
      <FormPage.Root
        title={title}
        dirty={dirty}
        onSubmit={async ({ action }) => {
          const e = checkForm(form);
          setErrors(e);
          if (errorCount(e) > 0) return false;
          await onSave(form, action !== 'draft');
        }}
        data-testid="po-form"
      >
        <OrderSection form={form} errors={errors} onChange={change} />
        <LinesSection form={form} errors={errors} onChange={change} />
        <FormPage.SaveBar
          onCancel={onCancel}
          cancelLabel={t('po.cancelForm')}
          secondaryAction={{ value: 'draft', label: t('po.saveDraft') }}
          saveLabel={t('po.saveSend')}
          summary={{ label: n('po.summary', form.lines.length), value: money(formTotal(form), lang) }}
        />
      </FormPage.Root>
    </AppShell.Page>
  );
}
