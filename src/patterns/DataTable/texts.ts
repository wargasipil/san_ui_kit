import type { Translations } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';

// dataTableTexts maps each text of DataTable to its kit text key.
export const dataTableTexts = {
  search: 'table.search',
  searchPlaceholder: 'table.searchPlaceholder',
  sort: 'table.sort',
  sortMenu: 'table.sortMenu',
  sortAsc: 'table.sortAsc',
  sortDesc: 'table.sortDesc',
  selectRow: 'table.selectRow',
  selectPage: 'table.selectPage',
  selected: 'table.selected',
  clearSelection: 'table.clearSelection',
  deleteSelected: 'table.deleteSelected',
  deleteAll: 'table.deleteAll',
  deleteSelectedTitle: 'table.deleteSelectedTitle',
  deleteSelectedMessage: 'table.deleteSelectedMessage',
  deleteAllTitle: 'table.deleteAllTitle',
  deleteAllMessage: 'table.deleteAllMessage',
  empty: 'table.empty',
  noMatch: 'table.noMatch',
  noMatchHint: 'table.noMatchHint',
  loading: 'table.loading',
  slow: 'loading.slow',
  prev: 'table.prev',
  next: 'table.next',
  pages: 'table.pages',
  pageItem: 'table.pageItem',
  lastPageItem: 'table.lastPageItem',
  range: 'table.range',
  expand: 'table.expand',
  collapse: 'table.collapse',
} as const satisfies Record<string, KitKey>;

export type DataTableTranslations = Translations<keyof typeof dataTableTexts>;

// filterSheetTexts maps each text of DataTable.FilterSheet (phones) to its
// kit text key; FilterSheet's own `translations` prop overrides them.
export const filterSheetTexts = {
  filterSort: 'table.filterSort',
  title: 'table.filterSortTitle',
  filtersOn: 'table.filtersOn',
  sort: 'table.sort',
  sortMenu: 'table.sortMenu',
  sortOrder: 'table.sortOrder',
  ascending: 'table.ascending',
  descending: 'table.descending',
  more: 'table.more',
  reset: 'table.reset',
  done: 'table.done',
  close: 'table.close',
} as const satisfies Record<string, KitKey>;

export type DataTableFilterSheetTranslations = Translations<keyof typeof filterSheetTexts>;
