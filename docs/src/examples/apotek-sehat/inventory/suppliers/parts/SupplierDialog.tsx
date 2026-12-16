import { Heading, Input, type InputProps, SimpleGrid } from '@chakra-ui/react';
import { FormDialog, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { Supplier } from '../data';
import { checkForm, fields, type FormErrors, formOf, nextCode, readForm, type SupForm } from '../form';
import type { SupKey } from '../messages';
import { FormField } from './FormField';

export interface SupplierDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  // editing is the supplier being edited; without it the dialog adds one.
  editing?: Supplier;
  // list is every supplier, for the code check and the next code.
  list: readonly Supplier[];
  // onSave sends the form; the dialog closes when it resolves.
  onSave(form: SupForm): Promise<unknown>;
}

// SupplierDialog adds or edits a supplier (guidelines section 6, "Creating
// things"). Ten short fields in one dialog, with the three of the bank
// account under a small heading: at the edge of rule 1's "about 8 fields",
// kept in a dialog because every field is one short line. Full screen on
// phones. The name is required; the code may stay empty and is then made
// (its placeholder shows the one it will get).
export function SupplierDialog({ open, onOpenChange, editing, list, onSave }: SupplierDialogProps) {
  const { t } = useT<SupKey>();
  const [errors, setErrors] = useState<FormErrors>({});
  const start = editing ? formOf(editing) : undefined;
  const input = (name: keyof SupForm, extra: InputProps = {}) => (
    <Input name={name} defaultValue={start?.[name]} {...extra} />
  );

  return (
    <FormDialog
      // A new key each time it opens, so the fields start from the right values.
      key={open ? (editing?.code ?? 'new') : 'closed'}
      open={open}
      onOpenChange={(d) => {
        if (!d.open) setErrors({});
        onOpenChange(d);
      }}
      title={editing ? t('sup.form.editTitle') : t('sup.form.addTitle')}
      description={editing ? undefined : t('sup.form.addDescription')}
      size="lg"
      onSubmit={async ({ data, form: el }) => {
        const form = readForm(data);
        const found = checkForm(form, list, editing?.code);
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
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
        <FormField
          label={t('sup.form.code')}
          optional
          hint={editing ? undefined : t('sup.form.codeHint')}
          error={errors.code}
        >
          {input('code', { placeholder: editing ? undefined : nextCode(list) })}
        </FormField>
        <FormField label={t('sup.form.name')} required error={errors.name}>
          {input('name')}
        </FormField>
        <FormField label={t('sup.form.phone')} error={errors.phone}>
          {input('phone', { type: 'tel', placeholder: '021 …' })}
        </FormField>
        <FormField label={t('sup.form.email')} error={errors.email}>
          {input('email', { type: 'email', placeholder: t('sup.form.emailPlaceholder') })}
        </FormField>
        <FormField label={t('sup.form.address')}>{input('address', { placeholder: t('sup.form.addressPlaceholder') })}</FormField>
        <FormField label={t('sup.form.city')}>{input('city')}</FormField>
        <FormField label={t('sup.form.termDays')} hint={t('sup.form.termHint')} error={errors.termDays}>
          {input('termDays', { inputMode: 'numeric', placeholder: '30' })}
        </FormField>
      </SimpleGrid>
      <Heading as="h3" textStyle="sm" fontWeight="semibold" color="ink" mt="2">
        {t('sup.form.bankHeading')}
      </Heading>
      <SimpleGrid columns={{ base: 1, md: 3 }} gap="4">
        <FormField label={t('sup.form.bank')}>{input('bank')}</FormField>
        <FormField label={t('sup.form.accountNo')} error={errors.accountNo}>
          {input('accountNo', { inputMode: 'numeric' })}
        </FormField>
        <FormField label={t('sup.form.holder')}>{input('holder')}</FormField>
      </SimpleGrid>
    </FormDialog>
  );
}
