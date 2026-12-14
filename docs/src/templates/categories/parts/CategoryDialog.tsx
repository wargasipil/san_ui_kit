import { Field, Input, NativeSelect, Switch } from '@chakra-ui/react';
import { FormDialog, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { Category } from '../data';
import { type CatForm, checkForm, fields, type FormErrors, formOf, parentChoices, readForm } from '../form';
import type { CatKey } from '../messages';
import { subsOf } from '../tree';
import { FormField } from './FormField';

export interface CategoryDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  list: readonly Category[];
  // editing is the category being edited; without it the dialog adds one.
  editing?: Category;
  // parent starts a new category under this group (Add sub-category).
  parent?: string;
  // onSave sends the form; the dialog closes when it resolves.
  onSave(form: CatForm): Promise<unknown>;
}

// CategoryDialog adds or edits a category (guidelines section 6, "Creating
// things"): four fields, so a dialog in the middle of the page, full screen
// on phones. The name is required; the parent is a group or none (then the
// category is a group itself): only two levels, so a sub-category is never
// offered as a parent, and a group with sub-categories keeps no parent.
export function CategoryDialog({ open, onOpenChange, list, editing, parent, onSave }: CategoryDialogProps) {
  const { t } = useT<CatKey>();
  const [errors, setErrors] = useState<FormErrors>({});
  const start = editing ? formOf(editing) : { name: '', parent: parent ?? '', note: '', rx: false };
  const choices = parentChoices(list, editing);
  // A group with sub-categories has no choice: it stays a group.
  const locked = editing !== undefined && subsOf(list, editing.id).length > 0;
  const title = editing ? t('cat.form.editTitle') : parent ? t('cat.form.addSubTitle') : t('cat.form.addTitle');

  return (
    <FormDialog
      // A new key each time it opens, so the fields start from the right values.
      key={open ? `${editing?.id ?? 'new'}-${parent ?? ''}` : 'closed'}
      open={open}
      onOpenChange={(d) => {
        if (!d.open) setErrors({});
        onOpenChange(d);
      }}
      title={title}
      description={editing ? undefined : t('cat.form.addDescription')}
      onSubmit={async ({ data, form: el }) => {
        const form = readForm(data);
        const found = checkForm(form, list, editing);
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
      <FormField label={t('cat.form.name')} required error={errors.name}>
        <Input name="name" defaultValue={start.name} placeholder={t('cat.form.namePlaceholder')} />
      </FormField>
      <FormField
        label={t('cat.form.parent')}
        hint={locked ? t('cat.form.parentLocked', { name: editing.name }) : t('cat.form.parentHint')}
        error={errors.parent}
      >
        <NativeSelect.Root disabled={locked}>
          <NativeSelect.Field name="parent" defaultValue={start.parent} data-testid="category-parent">
            <option value="">{t('cat.form.noParent')}</option>
            {choices.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </FormField>
      <FormField label={t('cat.form.note')} optional>
        <Input name="note" defaultValue={start.note} placeholder={t('cat.form.notePlaceholder')} />
      </FormField>
      <Field.Root>
        <Switch.Root name="rx" colorPalette="brand" defaultChecked={start.rx}>
          <Switch.HiddenInput />
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          <Switch.Label>{t('cat.form.rx')}</Switch.Label>
        </Switch.Root>
        <Field.HelperText>{t('cat.form.rxHint')}</Field.HelperText>
      </Field.Root>
    </FormDialog>
  );
}
