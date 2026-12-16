import { Input, SimpleGrid, Textarea } from '@chakra-ui/react';
import { FormDialog, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { Customer } from '../data';
import { checkForm, type CustForm, fields, type FormErrors, formOf, readForm } from '../form';
import type { CustKey } from '../messages';
import { FormField } from './FormField';

export interface CustomerDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  // editing is the customer being edited; without it the dialog adds one.
  editing?: Customer;
  // onSave sends the form; the dialog closes when it resolves.
  onSave(form: CustForm): Promise<unknown>;
}

// CustomerDialog adds or edits a customer (guidelines section 6, "Creating
// things"): six fields, so a dialog in the middle of the page, full screen
// on phones. Only the name is required; the BPJS number must have 13 digits
// and the NPWP 15 or 16, whatever is typed between them. The note's hint
// asks for allergies and regular medicines: an allergy shows as a red
// warning on the customer's page.
export function CustomerDialog({ open, onOpenChange, editing, onSave }: CustomerDialogProps) {
  const { t } = useT<CustKey>();
  const [errors, setErrors] = useState<FormErrors>({});
  const start = editing ? formOf(editing) : undefined;

  return (
    <FormDialog
      // A new key each time it opens, so the fields start from the right values.
      key={open ? (editing?.id ?? 'new') : 'closed'}
      open={open}
      onOpenChange={(d) => {
        if (!d.open) setErrors({});
        onOpenChange(d);
      }}
      title={editing ? t('cust.form.editTitle') : t('cust.form.addTitle')}
      description={editing ? undefined : t('cust.form.addDescription')}
      onSubmit={async ({ data, form: el }) => {
        const form = readForm(data);
        const found = checkForm(form);
        setErrors(found);
        const first = fields.find((f) => found[f]);
        if (first) {
          // Focus goes to the first field that needs an answer.
          (el.elements.namedItem(first) as HTMLElement | null)?.focus();
          return false;
        }
        await onSave(form);
      }}
    >
      <FormField label={t('cust.form.name')} required error={errors.name}>
        <Input name="name" defaultValue={start?.name} />
      </FormField>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <FormField label={t('cust.form.phone')} error={errors.phone}>
          <Input name="phone" type="tel" defaultValue={start?.phone} placeholder="08…" />
        </FormField>
        <FormField label={t('cust.form.bpjs')} hint={t('cust.form.bpjsHint')} error={errors.bpjs}>
          <Input name="bpjs" inputMode="numeric" defaultValue={start?.bpjs} fontFamily="mono" />
        </FormField>
      </SimpleGrid>
      <FormField label={t('cust.form.npwp')} hint={t('cust.form.npwpHint')} error={errors.npwp}>
        <Input name="npwp" inputMode="numeric" defaultValue={start?.npwp} fontFamily="mono" />
      </FormField>
      <FormField label={t('cust.form.address')}>
        <Input name="address" defaultValue={start?.address} placeholder={t('cust.form.addressPlaceholder')} />
      </FormField>
      <FormField label={t('cust.form.note')} hint={t('cust.form.noteHint')}>
        <Textarea name="note" defaultValue={start?.note} rows={2} autoresize />
      </FormField>
    </FormDialog>
  );
}
