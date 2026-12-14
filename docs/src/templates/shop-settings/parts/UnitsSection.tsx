import { Button, chakra, Flex, Input, Tag } from '@chakra-ui/react';
import { icons, SettingsPage, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { errorText } from '../errors';
import type { SsetPageKey } from '../messages';
import { addUnit, type FieldError, removeUnit } from '../settings';
import type { ShopSettingsStore } from '../useShopSettings';

// UnitsSection is Settings > Units: the units in use as removable tags and a
// field that adds one. The list is one setting: its changes count once in
// the unsaved bar and are stored with Save.
export function UnitsSection({ store }: { store: ShopSettingsStore }) {
  const { t } = useT<SsetPageKey>();
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<FieldError | undefined>();
  const units = store.values.units;

  const add = () => {
    const next = addUnit(units, draft);
    setError(next.error);
    if (next.error) return;
    store.set('units', next.units);
    setDraft('');
  };

  return (
    <SettingsPage.Card title={t('sset.sec.units')} description={t('sset.un.text')}>
      <SettingsPage.Row label={t('sset.un.list')} help={t('sset.un.listHelp', { n: units.length })} labelId="sset-units">
        <chakra.ul display="flex" flexWrap="wrap" gap="2" listStyle="none" m="0" p="0" aria-labelledby="sset-units">
          {units.map((u) => (
            <li key={u}>
              <Tag.Root size="lg" variant="surface">
                <Tag.Label>{u}</Tag.Label>
                <Tag.EndElement>
                  <Tag.CloseTrigger
                    aria-label={t('sset.un.remove', { name: u })}
                    onClick={() => store.set('units', removeUnit(units, u))}
                  />
                </Tag.EndElement>
              </Tag.Root>
            </li>
          ))}
        </chakra.ul>
      </SettingsPage.Row>
      <SettingsPage.Row label={t('sset.un.new')} help={t('sset.un.newHelp')} htmlFor="sset-unit" error={errorText(t, error)}>
        <Flex gap="2" w="full" maxW={{ md: '22rem' }}>
          <Input
            id="sset-unit"
            value={draft}
            aria-invalid={error ? true : undefined}
            onChange={(e) => {
              setDraft(e.currentTarget.value);
              setError(undefined);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                add();
              }
            }}
          />
          <Button variant="outline" onClick={add}>
            <icons.add aria-hidden="true" />
            {t('sset.un.add')}
          </Button>
        </Flex>
      </SettingsPage.Row>
    </SettingsPage.Card>
  );
}
