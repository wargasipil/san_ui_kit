import { Field, Input, type InputProps } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { SettingsKey } from '../messages';
import type { Field as FieldName, FormPart } from '../settings';

export interface TextFieldProps extends Omit<InputProps, 'value' | 'onChange' | 'form'> {
  form: FormPart;
  field: FieldName & ('towerName' | 'remoteUrl' | 'chat' | 'postLimit');
  label: SettingsKey;
  help?: SettingsKey;
}

// TextField is a labelled text input with its help line and, when the value
// is not right, its message under the field (Chakra's Field marks it invalid).
export function TextField({ form, field, label, help, required, ...input }: TextFieldProps) {
  const { t } = useT<SettingsKey>();
  const error = form.errors[field];
  return (
    <Field.Root required={required} invalid={error !== undefined}>
      <Field.Label>
        {t(label)}
        {required && <Field.RequiredIndicator />}
      </Field.Label>
      <Input value={form.values[field]} onChange={(e) => form.set(field, e.target.value)} {...input} />
      {error ? <Field.ErrorText>{t(error)}</Field.ErrorText> : help && <Field.HelperText>{t(help)}</Field.HelperText>}
    </Field.Root>
  );
}
