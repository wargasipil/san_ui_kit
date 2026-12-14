import { Field, Input, NativeSelect, Text, Textarea } from '@chakra-ui/react';
import { FormDialog, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { type Warehouse, warehouseKinds } from '../data';
import { checkAdd, readAdd } from '../form';
import type { WhKey } from '../messages';
import type { FieldError } from '../transfer';
import type { NewWarehouse } from '../useWarehouses';

export interface AddDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  list: readonly Warehouse[];
  // onSave sends the form; the dialog closes when it resolves.
  onSave(form: NewWarehouse): Promise<unknown>;
}

// AddDialog adds a warehouse (guidelines section 6, "Creating things"):
// three fields, so a dialog in the middle of the page, full screen on
// phones. The name is required; the type is a shop or reserve stock; the
// address is optional. After saving, the new warehouse's page opens.
export function AddDialog({ open, onOpenChange, list, onSave }: AddDialogProps) {
  const { t } = useT<WhKey>();
  const [error, setError] = useState<FieldError | undefined>();

  return (
    <FormDialog
      key={open ? 'open' : 'closed'}
      open={open}
      onOpenChange={(d) => {
        if (!d.open) setError(undefined);
        onOpenChange(d);
      }}
      title={t('wh.form.addTitle')}
      description={t('wh.form.addDescription')}
      onSubmit={async ({ data, form: el }) => {
        const form = readAdd(data);
        const found = checkAdd(form, list);
        setError(found.name);
        if (found.name) {
          (el.elements.namedItem('name') as HTMLElement | null)?.focus();
          return false;
        }
        await onSave(form);
      }}
    >
      <Field.Root required invalid={error !== undefined}>
        <Field.Label>
          {t('wh.form.name')}
          <Field.RequiredIndicator />
        </Field.Label>
        <Input name="name" placeholder={t('wh.form.namePlaceholder')} />
        <Field.ErrorText>{error ? t(error.key as WhKey, error.vars) : null}</Field.ErrorText>
      </Field.Root>
      <Field.Root>
        <Field.Label>{t('wh.form.kind')}</Field.Label>
        <NativeSelect.Root>
          <NativeSelect.Field name="kind" defaultValue="store">
            {warehouseKinds.map((k) => (
              <option key={k} value={k}>
                {t(`wh.kind.${k}`)}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </Field.Root>
      <Field.Root>
        <Field.Label>
          {t('wh.form.address')}
          <Text as="span" color="ink.muted" fontWeight="normal">
            {t('wh.form.optional')}
          </Text>
        </Field.Label>
        <Textarea name="address" rows={2} autoresize placeholder={t('wh.form.addressPlaceholder')} />
      </Field.Root>
    </FormDialog>
  );
}
