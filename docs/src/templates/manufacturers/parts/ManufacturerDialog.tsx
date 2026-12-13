import { SimpleGrid } from '@chakra-ui/react';
import { FormDialog, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { Manufacturer } from '../data';
import { checkForm, fields, type FormErrors, type MfForm, nextCode, readForm } from '../form';
import type { MfKey } from '../messages';
import { FormField } from './FormField';

export interface ManufacturerDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  // editing is the manufacturer being edited; without it the dialog adds one.
  editing?: Manufacturer;
  // list is every manufacturer, for the code check and the next code.
  list: readonly Manufacturer[];
  // onSave sends the form; the dialog closes when it resolves.
  onSave(form: MfForm): Promise<unknown>;
}

// ManufacturerDialog adds or edits a manufacturer (guidelines section 6,
// "Creating things"): six fields, so a dialog in the middle of the page,
// full screen on phones. The name is required; the code may stay empty and
// is then made (its placeholder shows the one it will get).
export function ManufacturerDialog({ open, onOpenChange, editing, list, onSave }: ManufacturerDialogProps) {
  const { t } = useT<MfKey>();
  const [errors, setErrors] = useState<FormErrors>({});
  const value = (f: keyof MfForm) => editing?.[f];

  return (
    <FormDialog
      // A new key each time it opens, so the fields start from the right values.
      key={open ? (editing?.code ?? 'new') : 'closed'}
      open={open}
      onOpenChange={(d) => {
        if (!d.open) setErrors({});
        onOpenChange(d);
      }}
      title={editing ? t('mf.form.editTitle') : t('mf.form.addTitle')}
      description={editing ? undefined : t('mf.form.addDescription')}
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
          name="code"
          label={t('mf.form.code')}
          optional
          defaultValue={value('code')}
          placeholder={editing ? undefined : nextCode(list)}
          hint={editing ? undefined : t('mf.form.codeHint')}
          error={errors.code}
        />
        <FormField name="name" label={t('mf.form.name')} required defaultValue={value('name')} error={errors.name} />
        <FormField
          name="phone"
          type="tel"
          label={t('mf.form.phone')}
          defaultValue={value('phone')}
          placeholder="021 …"
          error={errors.phone}
        />
        <FormField
          name="email"
          type="email"
          label={t('mf.form.email')}
          defaultValue={value('email')}
          placeholder={t('mf.form.emailPlaceholder')}
          error={errors.email}
        />
      </SimpleGrid>
      <FormField
        name="address"
        label={t('mf.form.address')}
        multiline
        defaultValue={value('address')}
        placeholder={t('mf.form.addressPlaceholder')}
      />
      <FormField
        name="note"
        label={t('mf.form.note')}
        defaultValue={value('note')}
        placeholder={t('mf.form.notePlaceholder')}
      />
    </FormDialog>
  );
}
