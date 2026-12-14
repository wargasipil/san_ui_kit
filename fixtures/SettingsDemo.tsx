import { Button, Input, Switch } from '@chakra-ui/react';
import {
  countChanges,
  confirm,
  notify,
  SettingsPage,
  type SettingsSectionGroup,
  useUnsavedGuard,
} from '@wargasipil/san-ui-kit';
import { DatabaseBackupIcon, GitBranchIcon, PrinterIcon, RotateCcwIcon, StoreIcon } from 'lucide-react';
import { useMemo, useState } from 'react';

// A small settings page for the SettingsPage stories: two groups, a section
// with a text field and a switch (the unsaved bar shows after a change), and
// a backups section with the danger card. Plain English demo texts.

interface Values {
  name: string;
  scan: boolean;
}

const saved0: Values = { name: 'Apotek Sehat', scan: true };

export interface SettingsDemoProps {
  // start is the section open at first; null opens the list on phones.
  start?: string | null;
  onValueChange?(details: { value: string | null }): void;
  onSave?(values: Values): void | Promise<void>;
}

export function SettingsDemo({ start = 'general', onValueChange, onSave }: SettingsDemoProps) {
  const [section, setSection] = useState<string | null>(start);
  const [saved, setSaved] = useState(saved0);
  const [values, setValues] = useState(saved0);
  const changes = countChanges(values, saved);
  const guard = useUnsavedGuard(changes);

  const groups = useMemo<SettingsSectionGroup[]>(
    () => [
      {
        label: 'Shop',
        items: [
          { value: 'general', label: 'General', icon: <StoreIcon />, summary: saved.name },
          { value: 'branches', label: 'Branches', icon: <GitBranchIcon />, summary: '3' },
        ],
      },
      { label: 'Devices', items: [{ value: 'printing', label: 'Printing', icon: <PrinterIcon /> }] },
      { label: 'System', items: [{ value: 'backups', label: 'Backups', icon: <DatabaseBackupIcon />, summary: '02:00' }] },
    ],
    [saved.name],
  );

  const go = async (next: string | null) => {
    if (!(await guard.ask())) return;
    setValues(saved);
    setSection(next);
    onValueChange?.({ value: next });
  };

  const restore = () =>
    confirm({
      title: 'Restore from backup?',
      description: 'All current data is replaced with the backup of 14 Dec 2026 02:00.',
      destructive: true,
      confirmLabel: 'Restore',
      confirmText: saved.name,
      onConfirm: () => {
        notify('Backup restored', 'success');
      },
    });

  return (
    <SettingsPage.Root sections={groups} value={section} onValueChange={({ value }) => void go(value)}>
      {(section ?? 'general') === 'general' && (
        <SettingsPage.Card title="Shop" description="Shown on receipts and in the app">
          <SettingsPage.Row label="App name" help="Above the menu and on receipts" htmlFor="demo-name">
            <Input
              id="demo-name"
              value={values.name}
              onChange={(e) => {
                const name = e.currentTarget.value;
                setValues((v) => ({ ...v, name }));
              }}
              data-testid="demo-name"
            />
          </SettingsPage.Row>
          <SettingsPage.Row label="Prescription scan required" help="Strong medicines need a scan" labelId="demo-scan" inline>
            <Switch.Root
              checked={values.scan}
              onCheckedChange={(d) => setValues((v) => ({ ...v, scan: d.checked }))}
              ids={{ label: 'demo-scan' }}
              data-testid="demo-scan"
            >
              <Switch.HiddenInput />
              <Switch.Control />
            </Switch.Root>
          </SettingsPage.Row>
        </SettingsPage.Card>
      )}
      {section === 'branches' && <SettingsPage.Card title="Branches">Three branches.</SettingsPage.Card>}
      {section === 'printing' && <SettingsPage.Card title="Printing">Receipt printer.</SettingsPage.Card>}
      {section === 'backups' && (
        <SettingsPage.Card
          tone="danger"
          title="Restore from backup"
          description="Replaces all current data with the backup. The app reloads."
        >
          <Button variant="outline" colorPalette="red" onClick={() => void restore()} data-testid="demo-restore">
            <RotateCcwIcon aria-hidden="true" />
            Restore…
          </Button>
        </SettingsPage.Card>
      )}
      <SettingsPage.UnsavedBar
        count={changes}
        onDiscard={() => setValues(saved)}
        onSave={async () => {
          await onSave?.(values);
          setSaved(values);
          notify('Settings saved', 'success');
        }}
      />
    </SettingsPage.Root>
  );
}
