import { Button, Flex, IconButton, Menu, Portal } from '@chakra-ui/react';
import { type Column, type I18n, icons, StatusBadge } from '@wargasipil/san-ui-kit';
import { DownloadIcon, RotateCcwIcon } from 'lucide-react';
import type { Backup } from './data';
import type { SsetPageKey } from './messages';
import { backupTime } from './records';

export type BackupColumn = 'time' | 'kind' | 'size' | 'status' | 'actions';

export interface BackupActions {
  download(b: Backup): void;
  restore(b: Backup): void;
}

interface Options extends Pick<I18n<SsetPageKey>, 't' | 'lang'> {
  actions: BackupActions;
}

// backupColumns gives the backups table: time, type (automatic, or manual
// with who made it), size, status, then Download and a "..." whose Restore
// this backup asks like the danger card. On phones a card shows the time as
// its title, the rest under it.
export function backupColumns({ t, lang, actions }: Options): Column<Backup, BackupColumn>[] {
  return [
    { key: 'time', header: t('sset.bk.col.time'), value: (b) => b.at, cell: (b) => backupTime(b.at, lang), card: 'title' },
    {
      key: 'kind',
      header: t('sset.bk.col.kind'),
      value: (b) => b.kind,
      cell: (b) => (b.kind === 'auto' ? t('sset.bk.kind.auto') : t('sset.bk.kind.manual', { by: b.by ?? '' })),
    },
    {
      key: 'size',
      header: t('sset.bk.col.size'),
      value: (b) => b.sizeMb,
      cell: (b) => t('sset.bk.mb', { n: b.sizeMb }),
      numeric: true,
    },
    {
      key: 'status',
      header: t('sset.bk.col.status'),
      cell: () => <StatusBadge status="passed" size="sm" label={t('sset.bk.ok')} />,
      sortable: false,
      card: 'badge',
    },
    {
      key: 'actions',
      header: '',
      sortable: false,
      width: '9rem',
      cell: (b) => (
        <Flex gap="1" justify="flex-end">
          <Button size="xs" variant="outline" onClick={() => actions.download(b)}>
            <DownloadIcon aria-hidden="true" />
            {t('sset.bk.download')}
          </Button>
          <Menu.Root>
            <Menu.Trigger asChild>
              <IconButton size="xs" variant="ghost" aria-label={t('sset.bk.more', { time: backupTime(b.at, lang) })}>
                <icons.more />
              </IconButton>
            </Menu.Trigger>
            <Portal>
              <Menu.Positioner>
                <Menu.Content>
                  <Menu.Item value="restore" color="red.fg" onClick={() => actions.restore(b)}>
                    <RotateCcwIcon aria-hidden="true" />
                    {t('sset.bk.restoreThis')}
                  </Menu.Item>
                </Menu.Content>
              </Menu.Positioner>
            </Portal>
          </Menu.Root>
        </Flex>
      ),
    },
  ];
}
