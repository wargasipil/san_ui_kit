// English texts of the kit's own components (the default language). id.ts
// has exactly the same keys; a unit test and the Dict type keep them equal.
//
// {name} is filled from t(key, {name: ...}). A key ending in _one is the
// singular form n() picks for a count of 1.
export const en = {
  'theme.label': 'Colour mode',
  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'theme.system': 'System',

  'lang.label': 'Language',
  'lang.en': 'English',
  'lang.id': 'Bahasa Indonesia',

  'nav.label': 'Main navigation',
  'nav.open': 'Open menu',
  'nav.close': 'Close menu',

  'status.passed': 'Passed',
  'status.failed': 'Failed',
  'status.running': 'Running',
  'status.warning': 'Warning',
  'status.pending': 'Pending',
  'status.skipped': 'Skipped',
  'status.info': 'Info',

  'confirm.title': 'Are you sure?',
  'confirm.confirm': 'Confirm',
  'confirm.cancel': 'Cancel',
  'confirm.delete': 'Delete',
  'confirm.failed': 'It did not work: {error}',

  'page.back': 'Back',

  'code.copy': 'Copy',
  'code.copied': 'Copied',

  'stat.up': 'Up {value}',
  'stat.down': 'Down {value}',
  'stat.flat': 'No change',

  'toast.close': 'Close',

  'empty.title': 'Nothing here yet',

  'table.search': 'Search',
  'table.searchPlaceholder': 'Search…',
  'table.sortBy': 'Sort by {label}',
  'table.selectRow': 'Select row',
  'table.selectPage': 'Select all on this page',
  'table.selected': '{n} selected',
  'table.clearSelection': 'Clear selection',
  'table.deleteSelected': 'Delete selected ({n})',
  'table.deleteAll': 'Delete all',
  'table.deleteSelectedTitle': 'Delete {n} rows?',
  'table.deleteSelectedTitle_one': 'Delete 1 row?',
  'table.deleteSelectedMessage': 'The {n} selected rows will be deleted. This cannot be undone.',
  'table.deleteSelectedMessage_one': 'The selected row will be deleted. This cannot be undone.',
  'table.deleteAllTitle': 'Delete all rows?',
  'table.deleteAllMessage': 'All {n} rows will be deleted, also those on other pages. This cannot be undone.',
  'table.empty': 'Nothing here yet',
  'table.noMatch': 'Nothing matches “{q}”',
  'table.noMatchHint': 'Try another search.',
  'table.loading': 'Loading…',
  'table.prev': 'Previous page',
  'table.next': 'Next page',
  'table.pages': 'Pages',
  'table.pageItem': 'page {page}',
  'table.lastPageItem': 'last page, page {page}',
  'table.range': '{from}–{to} of {total}',
} as const;

export type KitKey = keyof typeof en;
export type KitDict = Record<KitKey, string>;
