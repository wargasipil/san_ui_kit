import { Field, NativeSelect } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { SettingsKey } from '../messages';
import type { FormPart, Settings } from '../settings';
import { FieldGroup } from './FieldGroup';
import { TextField } from './TextField';

// RemoteGroup: where the tower finds San Remote and which browser it drives.
export function RemoteGroup({ form }: { form: FormPart }) {
  const { t } = useT<SettingsKey>();
  return (
    <FieldGroup title={t('settings.remote')}>
      <TextField
        form={form}
        field="remoteUrl"
        label="settings.remoteUrl"
        help="settings.remoteUrlHelp"
        required
        inputMode="url"
        fontFamily="mono"
      />
      <Field.Root>
        <Field.Label>{t('settings.browser')}</Field.Label>
        <NativeSelect.Root>
          <NativeSelect.Field
            value={form.values.browser}
            onChange={(e) => form.set('browser', e.target.value as Settings['browser'])}
          >
            <option value="base">{t('settings.browserBase')}</option>
            <option value="work">{t('settings.browserWork')}</option>
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </Field.Root>
    </FieldGroup>
  );
}
