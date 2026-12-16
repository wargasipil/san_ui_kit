import { type DetailActions, type DetailTabTree, icons, type I18n } from '@wargasipil/san-ui-kit';
import {
  ArchiveIcon,
  ArrowLeftRightIcon,
  BoxesIcon,
  ClipboardCheckIcon,
  HistoryIcon,
  LayoutGridIcon,
  PillIcon,
  StarIcon,
} from 'lucide-react';
import type { Warehouse } from './data';
import type { WhKey } from './messages';
import type { WarehouseCounts } from './stock';

// The detail page's tabs and header actions (guidelines section 5, "Detail
// pages", rules 1, 2 and 3).

type T = I18n<WhKey>['t'];

export interface TabCounts extends WarehouseCounts {
  counts: number;
  moves: number;
  waiting: number;
}

// tabsOf: the summary, then the Stock group (stock per medicine with its
// count; the batches, amber with the ones expiring soon; the movements; the
// stock counts), then Moves (amber while a request waits).
export function tabsOf(t: T, c: TabCounts): DetailTabTree {
  return [
    { value: 'summary', label: t('wh.tab.summary'), icon: <LayoutGridIcon /> },
    {
      label: t('wh.tab.stockGroup'),
      tabs: [
        { value: 'stock', label: t('wh.tab.stock'), icon: <PillIcon />, count: c.kinds },
        { value: 'batches', label: t('wh.tab.batches'), icon: <BoxesIcon />, count: c.soon, needsAction: c.soon > 0 },
        { value: 'movements', label: t('wh.tab.movements'), icon: <HistoryIcon /> },
        { value: 'counts', label: t('wh.tab.counts'), icon: <ClipboardCheckIcon /> },
      ],
    },
    {
      label: t('wh.tab.moveGroup'),
      tabs: [
        {
          value: 'moves',
          label: t('wh.tab.moves'),
          icon: <ArrowLeftRightIcon />,
          count: c.moves,
          needsAction: c.waiting > 0,
        },
      ],
    },
  ];
}

export interface HeaderHandlers {
  move(): void;
  count(): void;
  edit(): void;
  makeMain(): void;
  archive(): void;
}

// headerActions: Move stock is the solid main action, Start stock count the
// fast outline one; Edit, Make main warehouse and Archive (red, it asks
// first) sit in "...".
export function headerActions(t: T, w: Warehouse, h: HeaderHandlers): DetailActions {
  return {
    main: { value: 'move', label: t('wh.move'), icon: <ArrowLeftRightIcon />, onSelect: h.move },
    others: [{ value: 'count', label: t('wh.startCount'), icon: <ClipboardCheckIcon />, onSelect: h.count }],
    more: [
      { value: 'edit', label: t('wh.row.edit'), icon: <icons.edit />, onSelect: h.edit },
      ...(w.main ? [] : [{ value: 'main', label: t('wh.makeMain'), icon: <StarIcon />, onSelect: h.makeMain }]),
      { value: 'archive', label: t('wh.row.archive'), icon: <ArchiveIcon />, destructive: true, onSelect: h.archive },
    ],
  };
}
