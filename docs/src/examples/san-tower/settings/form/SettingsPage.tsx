import { Button, HStack, Stack, Text } from '@chakra-ui/react';
import { AppShell, BusyButton, FormAlert, notify, PageHeader, SanForm, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { AppFrame } from '../../shared/AppFrame';
import type { SettingsKey } from './messages';
import { FieldGroup } from './parts/FieldGroup';
import { RemoteGroup } from './parts/RemoteGroup';
import { ReportsGroup } from './parts/ReportsGroup';
import { TextField } from './parts/TextField';
import { changed, type Errors, type FormPart, saved, saveSettings, type Settings, validate } from './settings';
import { useLeaveGuard } from './useLeaveGuard';

// A settings form, about 720 px wide, with its own Save bar (on phones it
// shows only while something changed, in place of the bottom bar). Fields
// come in titled groups. Their messages show after
// the first Save and then follow the typing. Save locks the form while the
// request runs (SanForm + BusyButton) and ends with a toast. While there are
// unsaved changes, leaving through the menu asks first, and so does closing
// the tab.
export default function SettingsPage() {
  const { t } = useT<SettingsKey>();
  const [base, setBase] = useState<Settings>(saved);
  const [values, setValues] = useState<Settings>(saved);
  const [checked, setChecked] = useState(false);
  const dirty = changed(values, base);
  const { leave } = useLeaveGuard(dirty);
  const errors: Errors = checked ? validate(values) : {};
  const hasErrors = Object.keys(errors).length > 0;

  const form: FormPart = {
    values,
    errors,
    set: (field, value) => setValues((v) => ({ ...v, [field]: value })),
  };

  const save = async () => {
    setChecked(true);
    if (Object.keys(validate(values)).length > 0) return;
    const next = await saveSettings(values);
    setBase(next);
    setChecked(false);
    notify(t('settings.saved'), 'success');
  };

  const reset = () => {
    setValues(base);
    setChecked(false);
  };

  return (
    <AppFrame page="settings" onNavigate={leave}>
      {/* Phones keep the bottom navigation bar while nothing changed; the Save bar takes its place once a
          field changes (as SettingsPage's unsaved bar). */}
      <AppShell.Page width="form" bottomBar={!dirty}>
        <PageHeader.Root>
          <PageHeader.Title>{t('settings.title')}</PageHeader.Title>
          <PageHeader.Description>{t('settings.description')}</PageHeader.Description>
        </PageHeader.Root>

        <SanForm onSubmit={save} noValidate>
          {hasErrors && <FormAlert>{t('settings.err.summary')}</FormAlert>}
          <Stack gap="6">
            <FieldGroup title={t('settings.general')}>
              <TextField
                form={form}
                field="towerName"
                label="settings.towerName"
                help="settings.towerNameHelp"
                required
              />
            </FieldGroup>
            <RemoteGroup form={form} />
            <ReportsGroup form={form} />
            <FieldGroup title={t('settings.posting')}>
              <TextField
                form={form}
                field="postLimit"
                label="settings.postLimit"
                inputMode="numeric"
                maxW="32"
                required
              />
            </FieldGroup>
          </Stack>

          <HStack
            display={{ base: dirty ? 'flex' : 'none', md: 'flex' }}
            position="sticky"
            bottom="0"
            bg="page"
            borderTopWidth="1px"
            borderColor="border"
            py="3"
            mt="6"
            gap="3"
            justify="flex-end"
            wrap="wrap"
          >
            {dirty && (
              <Text flex={{ base: '1 0 100%', md: '1' }} color="ink.muted" fontSize="sm" role="status">
                {t('settings.unsaved')}
              </Text>
            )}
            <Button variant="outline" disabled={!dirty} onClick={reset}>
              {t('settings.reset')}
            </Button>
            <BusyButton type="submit" colorPalette="brand" busyLabel={t('settings.saving')}>
              {t('settings.save')}
            </BusyButton>
          </HStack>
        </SanForm>
      </AppShell.Page>
    </AppFrame>
  );
}
