// Public API of @wargasipil/san-ui-kit. Everything an app or the docs site
// uses is exported from here.

// Theme
export { system, config } from './theme/system';
export {
  brand,
  brandSemantic,
  brandSolidDark,
  chart,
  chartColors,
  fonts,
  gray,
  statusPalette,
  surfaces,
  type ChartSlot,
  type Mode,
  type Pair,
  type Status,
} from './theme/colors';
export { contrastRatio, luminance, parseHex } from './theme/contrast';
export {
  applyColorMode,
  COLOR_MODE_KEY,
  colorModeScript,
  initColorMode,
  resolveColorMode,
  useColorMode,
  useColorModeValue,
  type ColorModeSetting,
  type ColorModeState,
} from './theme/colorMode';

// Provider
export { SanProvider, LANG_KEY, type SanProviderProps } from './SanProvider';

// i18n
export { useT, type I18n } from './i18n/context';
export {
  defineMessages,
  isLang,
  kitMessages,
  langs,
  mergeMessages,
  translate,
  type Dictionaries,
  type KitKey,
  type Lang,
  type Messages,
  type Vars,
} from './i18n/translate';

// Components
export { AppShell, type AppShellProps, type NavItem } from './components/AppShell';
export { ThemeSwitch, LanguageSwitch } from './components/Switches';
export { KitToaster, notify, toast, toaster, type NotifyAction, type NotifyType } from './components/toast';
export { StatusBadge, statuses, type StatusBadgeProps } from './components/StatusBadge';
export { EmptyState, type EmptyStateProps } from './components/EmptyState';
export {
  ConfirmDialog,
  ConfirmHost,
  confirm,
  type ConfirmDialogProps,
  type ConfirmOptions,
} from './components/ConfirmDialog';
export { PageHeader, type PageBack, type PageHeaderProps } from './components/PageHeader';
export { CodeBlock, type CodeBlockProps } from './components/CodeBlock';
export { Stat, type StatProps, type Trend } from './components/Stat';
export { DataTable, type Column, type DataTableProps } from './components/DataTable/DataTable';
export { SortHeader, useSort, type SortHeaderProps } from './components/DataTable/sort';
export {
  clampPage,
  compareValues,
  filterRows,
  nextSort,
  pageCount,
  pageRange,
  pageSelection,
  paginate,
  pruneSelection,
  sortRows,
  textMatch,
  togglePage,
  toggleRow,
  type PageSelection,
  type RowKey,
  type SortState,
  type SortValue,
} from './components/DataTable/logic';
