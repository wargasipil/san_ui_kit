import { Field, Input, Text } from '@chakra-ui/react';
import { FormDialog, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { Branch } from '../data';
import { errorText } from '../errors';
import type { SsetPageKey } from '../messages';
import { checkBranch, type NewBranch } from '../records';
import type { FieldError } from '../settings';

export interface BranchDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  branches: readonly Branch[];
  onSave(form: NewBranch): void;
}

// BranchDialog adds a branch (guidelines section 6, "Creating things"): a
// name, required and new, and an optional address.
export function BranchDialog({ open, onOpenChange, branches, onSave }: BranchDialogProps) {
  const { t } = useT<SsetPageKey>();
  const [error, setError] = useState<FieldError | undefined>();
  return (
    <FormDialog
      key={open ? 'open' : 'closed'}
      open={open}
      onOpenChange={(d) => {
        if (!d.open) setError(undefined);
        onOpenChange(d);
      }}
      title={t('sset.br.add')}
      description={t('sset.br.dialogText')}
      onSubmit={({ data, form: el }) => {
        const form = { name: String(data.get('name') ?? ''), address: String(data.get('address') ?? '') };
        const found = checkBranch(form, branches);
        setError(found.name);
        if (found.name) {
          (el.elements.namedItem('name') as HTMLElement | null)?.focus();
          return false;
        }
        onSave(form);
      }}
    >
      <Field.Root required invalid={error !== undefined}>
        <Field.Label>
          {t('sset.br.name')}
          <Field.RequiredIndicator />
        </Field.Label>
        <Input name="name" placeholder={t('sset.br.namePlaceholder')} data-testid="sset-branch-name" />
        <Field.ErrorText>{errorText(t, error)}</Field.ErrorText>
      </Field.Root>
      <Field.Root>
        <Field.Label>
          {t('sset.br.address')}
          <Text as="span" color="ink.muted" fontWeight="normal">
            {t('sset.br.optional')}
          </Text>
        </Field.Label>
        <Input name="address" />
      </Field.Root>
    </FormDialog>
  );
}
