import { NativeSelect } from '@chakra-ui/react';
import { type ColorModeSetting, notify, SettingsPage, useColorMode, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { warehouses } from '../data';
import type { ProfKey } from '../messages';
import { readWarehouse, type WarehouseId, writeWarehouse } from '../profile';
import { Choice } from './Choice';

// The browser's storage; none while the page renders on a server.
const storage = () => (typeof localStorage === 'undefined' ? undefined : localStorage);

// PreferencesCard holds what this device remembers for the person: the
// warehouse in use at sign-in, the language and the appearance. Each one
// applies and saves on change (a toast says so), with no Save button.
export function PreferencesCard() {
  const { t, lang, setLang } = useT<ProfKey>();
  const { setting, setColorMode } = useColorMode();
  const [warehouse, setWarehouse] = useState<WarehouseId>(() => readWarehouse(storage()));
  const saved = () => notify(t('prof.savedDevice'), 'success');

  return (
    <SettingsPage.Card title={t('prof.prefs')} description={t('prof.prefsText')}>
      <SettingsPage.Row label={t('prof.warehouse')} help={t('prof.warehouseHelp')} htmlFor="prof-warehouse">
        <NativeSelect.Root maxW={{ md: '22rem' }}>
          <NativeSelect.Field
            id="prof-warehouse"
            value={warehouse}
            onChange={(e) => {
              const id = e.currentTarget.value as WarehouseId;
              setWarehouse(id);
              writeWarehouse(storage(), id);
              saved();
            }}
          >
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </SettingsPage.Row>
      <SettingsPage.Row label={t('prof.language')} labelId="prof-language">
        <Choice
          value={lang}
          labelledBy="prof-language"
          items={[
            { value: 'id', label: t('prof.lang.id') },
            { value: 'en', label: t('prof.lang.en') },
          ]}
          onChange={(v) => {
            setLang(v);
            saved();
          }}
        />
      </SettingsPage.Row>
      <SettingsPage.Row label={t('prof.theme')} labelId="prof-theme">
        <Choice<ColorModeSetting>
          value={setting}
          labelledBy="prof-theme"
          items={[
            { value: 'light', label: t('prof.theme.light') },
            { value: 'dark', label: t('prof.theme.dark') },
            { value: 'system', label: t('prof.theme.system') },
          ]}
          onChange={(v) => {
            setColorMode(v);
            saved();
          }}
        />
      </SettingsPage.Row>
    </SettingsPage.Card>
  );
}
