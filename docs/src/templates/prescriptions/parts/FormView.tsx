import { AppShell, FormPage, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { checkRx, lineErrors, makeRx, newForm, patientErrors, type RxErrors, type RxForm } from '../form';
import type { RxPageKey } from '../messages';
import type { Rx } from '../selling';
import { LinesSection } from './LinesSection';
import { PatientSection } from './PatientSection';

export interface FormViewProps {
  onCancel(): void;
  // onSave saves the prescription; fill: open the cashier with it after.
  onSave(make: (n: number) => Rx, fill: boolean): Promise<void>;
}

// FormView is "New prescription", a big form on its own page (FormPage):
// Patient & doctor, then the Medicines with their lines. The save bar has
// Cancel, Save (outline, the secondary action) and the solid "Save & fill
// at cashier", the usual next step; its summary counts the medicines.
export function FormView({ onCancel, onSave }: FormViewProps) {
  const { t, n } = useT<RxPageKey>();
  const [form, setForm] = useState<RxForm>(newForm);
  const [errors, setErrors] = useState<RxErrors>({ lines: {} });
  const [dirty, setDirty] = useState(false);
  const change = (f: RxForm) => {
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
          {t('rx.back')}
        </PageHeader.Back>
        <PageHeader.Title>{t('rx.formTitle')}</PageHeader.Title>
      </PageHeader.Root>
      <FormPage.Root
        title={t('rx.formTitle')}
        dirty={dirty}
        onSubmit={async ({ action }) => {
          const e = checkRx(form);
          setErrors(e);
          if (patientErrors(e) + lineErrors(e) > 0) return false;
          await onSave((n) => makeRx(form, n), action !== 'keep');
        }}
      >
        <PatientSection form={form} errors={errors} onChange={change} />
        <LinesSection form={form} errors={errors} onChange={change} />
        <FormPage.SaveBar
          onCancel={onCancel}
          cancelLabel={t('rx.cancelForm')}
          secondaryAction={{ value: 'keep', label: t('rx.save') }}
          saveLabel={t('rx.saveFill')}
          summary={{ label: n('rx.summary', form.lines.filter((l) => l.sku).length) }}
        />
      </FormPage.Root>
    </AppShell.Page>
  );
}
