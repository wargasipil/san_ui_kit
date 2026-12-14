import type { I18n, SettingsSectionGroup } from '@wargasipil/san-ui-kit';
import {
  DatabaseBackupIcon,
  DownloadIcon,
  GitBranchIcon,
  GlobeIcon,
  PrinterIcon,
  RulerIcon,
  StoreIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { appVersion, type Backup, type Branch, now } from './data';
import type { SsetPageKey } from './messages';
import { backupDate, lastBackupSummary, timeOf } from './records';
import { sectionGroups, type SectionId, type ShopSettings } from './settings';

const icons: Record<SectionId, ReactNode> = {
  general: <StoreIcon />,
  branches: <GitBranchIcon />,
  units: <RulerIcon />,
  printing: <PrinterIcon />,
  backups: <DatabaseBackupIcon />,
  remote: <GlobeIcon />,
  updates: <DownloadIcon />,
};

interface Data extends Pick<I18n<SsetPageKey>, 't' | 'lang'> {
  saved: ShopSettings;
  branches: readonly Branch[];
  backups: readonly Backup[];
}

// summaryOf is a section's current value at the end of its phone row: the
// shop's name, the number of branches, the last backup, remote access on or
// off, the version; none where one word cannot say it (units, printing).
function summaryOf(id: SectionId, { t, lang, saved, branches, backups }: Data): string | undefined {
  switch (id) {
    case 'general':
      return saved.appName;
    case 'branches':
      return String(branches.length);
    case 'backups': {
      const last = lastBackupSummary(backups, now);
      if (last.kind === 'never') return t('sset.bk.never');
      return last.kind === 'today' ? t('sset.bk.today', { time: timeOf(last.backup.at) }) : backupDate(last.backup.at, lang);
    }
    case 'remote':
      return saved.remote ? t('sset.rm.active') : t('sset.rm.off');
    case 'updates':
      return t('sset.v', { v: appVersion });
    default:
      return undefined;
  }
}

// sectionsOf gives the menu and the phone list: Shop (General, Branches,
// Units), Devices (Printing), System (Backups, Remote access, Updates).
export function sectionsOf(data: Data): SettingsSectionGroup[] {
  return sectionGroups.map((g) => ({
    label: data.t(`sset.group.${g.group}`),
    items: g.ids.map((id) => ({
      value: id,
      label: data.t(`sset.sec.${id}`),
      icon: icons[id],
      summary: summaryOf(id, data),
    })),
  }));
}
