import { Button, Flex, Input } from '@chakra-ui/react';
import { BusyButton, DataTable, SettingsPage, useBusyAction, useT } from '@wargasipil/san-ui-kit';
import { DatabaseBackupIcon, RotateCcwIcon } from 'lucide-react';
import { useMemo } from 'react';
import { type BackupActions, type BackupColumn, backupColumns } from '../backupColumns';
import type { Backup } from '../data';
import { errorText } from '../errors';
import type { SsetPageKey } from '../messages';
import { newestBackup } from '../records';
import type { ShopSettingsStore } from '../useShopSettings';
import { Toggle } from './Toggle';

export interface BackupsSectionProps {
  store: ShopSettingsStore;
  actions: BackupActions;
  onBackUp(): Promise<unknown>;
}

// BackupsSection is Settings > Backups: the list of backups with Back up now,
// the schedule (a switch and the time, saved with the page's Save), and last
// the danger card: Restore from backup, which asks to type the shop's name.
export function BackupsSection({ store, actions, onBackUp }: BackupsSectionProps) {
  const { t, lang } = useT<SsetPageKey>();
  const { values, errors, set, backups } = store;
  const columns = useMemo(() => backupColumns({ t, lang, actions }), [t, lang, actions]);
  const backUp = useBusyAction(onBackUp);
  const newest = newestBackup(backups);

  return (
    <>
      <SettingsPage.Card
        title={t('sset.sec.backups')}
        description={
          store.saved.autoBackup ? t('sset.bk.text', { time: store.saved.backupTime }) : t('sset.bk.textOff')
        }
        actions={
          <BusyButton size="sm" colorPalette="brand" busy={backUp.busy} onClick={() => void backUp.run()} data-testid="sset-backup-now">
            <DatabaseBackupIcon aria-hidden="true" />
            {t('sset.bk.now')}
          </BusyButton>
        }
      >
        <DataTable.Root<Backup, BackupColumn> rows={backups} columns={columns} rowKey={(b) => b.id} label={t('sset.bk.label')}>
          <DataTable.Table />
        </DataTable.Root>
      </SettingsPage.Card>

      <SettingsPage.Card title={t('sset.bk.schedule')}>
        <SettingsPage.Row
          label={t('sset.bk.auto')}
          help={t('sset.bk.autoHelp')}
          labelId="sset-autobackup"
          error={errorText(t, errors.backupTime)}
        >
          <Flex align="center" gap="3">
            <Toggle checked={values.autoBackup} onChange={(v) => set('autoBackup', v)} labelledBy="sset-autobackup" />
            <Input
              inputMode="numeric"
              placeholder="02:00"
              maxW="9rem"
              aria-label={t('sset.bk.timeLabel')}
              disabled={!values.autoBackup}
              value={values.backupTime}
              aria-invalid={errors.backupTime ? true : undefined}
              onChange={(e) => set('backupTime', e.currentTarget.value)}
            />
          </Flex>
        </SettingsPage.Row>
      </SettingsPage.Card>

      <SettingsPage.Card tone="danger" title={t('sset.bk.danger')} description={t('sset.bk.dangerText')}>
        <Button
          variant="outline"
          colorPalette="red"
          disabled={!newest}
          onClick={() => newest && actions.restore(newest)}
          data-testid="sset-restore"
        >
          <RotateCcwIcon aria-hidden="true" />
          {t('sset.bk.restore')}
        </Button>
      </SettingsPage.Card>
    </>
  );
}
