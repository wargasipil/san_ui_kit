import { Button, Input, Switch } from '@chakra-ui/react';
import {
  confirm,
  countChanges,
  notify,
  SettingsPage,
  type SettingsSectionGroup,
  useT,
  useUnsavedGuard,
} from '@wargasipil/san-ui-kit';
import { DatabaseBackupIcon, GitBranchIcon, PrinterIcon, RotateCcwIcon, StoreIcon } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import type { DemoKey } from '../demoMessages';

// The made-up shop.
const start = { name: 'Apotek Sehat', scan: true };

// A shop's settings: the grouped section menu (phones: the list with each
// section's current value), a section of cards, the dark unsaved bar after a
// change, a question before leaving with changes, and the danger card whose
// action asks to type the shop's name.
export default function SettingsPageBasic() {
  const { t } = useT<DemoKey>();
  const [section, setSection] = useState<string | null>('general');
  const [saved, setSaved] = useState(start);
  const [values, setValues] = useState(start);
  const changes = countChanges(values, saved);
  const guard = useUnsavedGuard(changes);
  const scanId = useId();

  const groups = useMemo<SettingsSectionGroup[]>(
    () => [
      {
        label: t('demo.settings.shop'),
        items: [
          { value: 'general', label: t('demo.settings.general'), icon: <StoreIcon />, summary: saved.name },
          { value: 'branches', label: t('demo.settings.branches'), icon: <GitBranchIcon />, summary: '3' },
        ],
      },
      {
        label: t('demo.settings.devices'),
        items: [{ value: 'printing', label: t('demo.settings.printing'), icon: <PrinterIcon /> }],
      },
      {
        label: t('demo.settings.system'),
        items: [{ value: 'backups', label: t('demo.settings.backups'), icon: <DatabaseBackupIcon />, summary: '02:00' }],
      },
    ],
    [t, saved.name],
  );

  // Another section (or page) asks first while something is unsaved.
  const go = async (next: string | null) => {
    if (!(await guard.ask())) return;
    setValues(saved);
    setSection(next);
  };

  const restore = () =>
    confirm({
      title: t('demo.settings.restoreAsk'),
      description: t('demo.settings.restoreAskText'),
      destructive: true,
      confirmLabel: t('demo.settings.restore'),
      confirmText: saved.name,
      onConfirm: () => {
        notify(t('demo.settings.restored'), 'success');
      },
    });

  return (
    <SettingsPage.Root sections={groups} value={section} onValueChange={({ value }) => void go(value)} p="4">
      {(section ?? 'general') === 'general' && (
        <SettingsPage.Card title={t('demo.settings.shop')} description={t('demo.settings.shopText')}>
          <SettingsPage.Row label={t('demo.settings.appName')} help={t('demo.settings.appNameHelp')} htmlFor="app-name">
            <Input
              id="app-name"
              value={values.name}
              onChange={(e) => {
                const name = e.currentTarget.value;
                setValues((v) => ({ ...v, name }));
              }}
            />
          </SettingsPage.Row>
          <SettingsPage.Row label={t('demo.settings.scan')} help={t('demo.settings.scanHelp')} labelId={scanId} inline>
            <Switch.Root
              checked={values.scan}
              onCheckedChange={(d) => setValues((v) => ({ ...v, scan: d.checked }))}
              ids={{ label: scanId }}
            >
              <Switch.HiddenInput />
              <Switch.Control />
            </Switch.Root>
          </SettingsPage.Row>
        </SettingsPage.Card>
      )}
      {section === 'branches' && (
        <SettingsPage.Card title={t('demo.settings.branches')}>{t('demo.settings.branchesText')}</SettingsPage.Card>
      )}
      {section === 'printing' && (
        <SettingsPage.Card title={t('demo.settings.printing')}>{t('demo.settings.printingText')}</SettingsPage.Card>
      )}
      {section === 'backups' && (
        <SettingsPage.Card
          tone="danger"
          title={t('demo.settings.restoreTitle')}
          description={t('demo.settings.restoreText')}
        >
          <Button variant="outline" colorPalette="red" onClick={() => void restore()}>
            <RotateCcwIcon aria-hidden="true" />
            {t('demo.settings.restoreButton')}
          </Button>
        </SettingsPage.Card>
      )}
      <SettingsPage.UnsavedBar
        count={changes}
        onDiscard={() => setValues(saved)}
        onSave={() => {
          setSaved(values);
          notify(t('demo.settings.saved'), 'success');
        }}
      />
    </SettingsPage.Root>
  );
}
