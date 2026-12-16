import { type DetailActions, type DetailTabTree, type I18n, icons } from '@wargasipil/san-ui-kit';
import { ArchiveIcon, FolderTreeIcon, FolderPlusIcon, LayoutGridIcon, PillIcon } from 'lucide-react';
import type { CatKey } from './messages';

// A category's tabs and header actions (guidelines section 5, "Detail
// pages", rules 1, 2 and 3).

type T = I18n<CatKey>['t'];

export interface TabCounts {
  medicines: number;
  // subs is the number of sub-categories, or null for a sub-category (it
  // has no such tab: two levels only).
  subs: number | null;
}

// tabsOf: the summary, then the Contents group with the medicines and, on a
// group, its sub-categories.
export function tabsOf(t: T, c: TabCounts): DetailTabTree {
  return [
    { value: 'summary', label: t('cat.tab.summary'), icon: <LayoutGridIcon /> },
    {
      label: t('cat.tab.contents'),
      tabs: [
        { value: 'medicines', label: t('cat.tab.medicines'), icon: <PillIcon />, count: c.medicines },
        ...(c.subs === null ? [] : [{ value: 'subs', label: t('cat.tab.subs'), icon: <FolderTreeIcon />, count: c.subs }]),
      ],
    },
  ];
}

export interface HeaderHandlers {
  edit(): void;
  // addSub is there on a group only.
  addSub?(): void;
  archive(): void;
}

// headerActions: Edit is the solid main action; Add sub-category (groups
// only) and Archive (red, last) sit in "...".
export function headerActions(t: T, h: HeaderHandlers): DetailActions {
  return {
    main: { value: 'edit', label: t('cat.edit'), icon: <icons.edit />, onSelect: h.edit },
    more: [
      ...(h.addSub ? [{ value: 'addSub', label: t('cat.row.addSub'), icon: <FolderPlusIcon />, onSelect: h.addSub }] : []),
      { value: 'archive', label: t('cat.row.archive'), icon: <ArchiveIcon />, destructive: true, onSelect: h.archive },
    ],
  };
}
