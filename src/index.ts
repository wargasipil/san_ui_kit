// Public API of @wargasipil/san-ui-kit. What is exported here (and from the
// `/theme` entry, src/theme/index.ts) is public; everything else is internal.
// etc/exports.txt lists every export: `npm run exports:check` fails when this
// file changes the list, and `npm run exports:update` rewrites it on purpose.
//
// The folders are layers, each importing only from the ones before it:
// theme, i18n, icons, loading and dates -> components -> patterns -> layouts (src/architecture.test.ts).

// Theme: tokens, colours, colour mode, contrast (also in the `/theme` entry)
export * from './theme';
export { tokensConfig } from './theme/config';
export { ColorModeContext, useColorMode, useColorModeValue, type ColorModeState } from './theme/colorModeContext';
export { useRecipeStyles, useSlotStyles } from './theme/recipe';

// The system: tokens plus every component's recipe
export { config, system } from './system';
export { recipes, slotRecipes } from './recipes';

// Provider
export { SanProvider, LANG_KEY, type SanProviderProps } from './SanProvider';

// i18n
export { useT, useTexts, type I18n, type Texts, type Translations } from './i18n/context';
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

// Icons: the meaning map (one Lucide icon per meaning) and SanIcon
export * from './icons';

// Loading: the loader timing, busy actions, skeletons, withTimeout
export * from './loading';

// Dates: reading typed dates and times, showing them, the standard values (used by the pickers)
export * from './dates';

// Components (use only the theme and the icons)
export * from './components/Avatar';
export * from './components/BarChart';
export * from './components/BackButton';
export * from './components/BusyButton';
export * from './components/CodeInput';
export * from './components/CodeBlock';
export * from './components/DatePicker';
export * from './components/DateRangePicker';
export * from './components/DateTimePicker';
export * from './components/CountBadge';
export * from './components/EmptyState';
export * from './components/FactList';
export * from './components/FormAlert';
export * from './components/LanguageSwitch';
export * from './components/MoneyInput';
export * from './components/PasswordInput';
export * from './components/QuickFilter';
export * from './components/ResendCode';
export * from './components/SearchInput';
export * from './components/Stat';
export * from './components/StatusBadge';
export * from './components/StepBar';
export * from './components/SummaryTiles';
export * from './components/TermsCheckbox';
export * from './components/ThemeSwitch';
export * from './components/TimePicker';
export * from './components/Toast';
export * from './components/WarningBar';

// Patterns (combine components)
export * from './patterns/Account';
export * from './patterns/ConfirmDialog';
export * from './patterns/DataTable';
export * from './patterns/FormDialog';
export * from './patterns/FormPage';
export * from './patterns/GoogleNewcomer';
export * from './patterns/GoogleSignIn';
export * from './patterns/ImportDialog';
export * from './patterns/JobDialog';
export * from './patterns/Notifications';
export * from './patterns/PageHeader';
export * from './patterns/SanForm';
export * from './patterns/Statement';

// Layouts (arrange pages)
export * from './layouts/AppShell';
export * from './layouts/AuthLayout';
export * from './layouts/DetailPage';
export * from './layouts/SettingsPage';
