import { avatarRecipe } from './components/Avatar/Avatar.recipe';
import { barChartRecipe } from './components/BarChart/BarChart.recipe';
import { backButtonRecipe } from './components/BackButton/BackButton.recipe';
import { busyButtonRecipe } from './components/BusyButton/BusyButton.recipe';
import { codeInputRecipe } from './components/CodeInput/CodeInput.recipe';
import { datePickerRecipe } from './components/DatePicker/DatePicker.recipe';
import { dateRangePickerRecipe } from './components/DateRangePicker/DateRangePicker.recipe';
import { dateTimePickerRecipe } from './components/DateTimePicker/DateTimePicker.recipe';
import { codeBlockRecipe } from './components/CodeBlock/CodeBlock.recipe';
import { countBadgeRecipe } from './components/CountBadge/CountBadge.recipe';
import { emptyStateRecipe } from './components/EmptyState/EmptyState.recipe';
import { factListRecipe } from './components/FactList/FactList.recipe';
import { formAlertRecipe } from './components/FormAlert/FormAlert.recipe';
import { languageSwitchRecipe } from './components/LanguageSwitch/LanguageSwitch.recipe';
import { passwordInputRecipe } from './components/PasswordInput/PasswordInput.recipe';
import { quickFilterRecipe } from './components/QuickFilter/QuickFilter.recipe';
import { resendCodeRecipe } from './components/ResendCode/ResendCode.recipe';
import { searchInputRecipe } from './components/SearchInput/SearchInput.recipe';
import { moneyInputRecipe } from './components/MoneyInput/MoneyInput.recipe';
import { statRecipe } from './components/Stat/Stat.recipe';
import { statusBadgeRecipe } from './components/StatusBadge/StatusBadge.recipe';
import { stepBarRecipe } from './components/StepBar/StepBar.recipe';
import { summaryTilesRecipe } from './components/SummaryTiles/SummaryTiles.recipe';
import { termsCheckboxRecipe } from './components/TermsCheckbox/TermsCheckbox.recipe';
import { themeSwitchRecipe } from './components/ThemeSwitch/ThemeSwitch.recipe';
import { timePickerRecipe } from './components/TimePicker/TimePicker.recipe';
import { toastRecipe } from './components/Toast/Toast.recipe';
import { warningBarRecipe } from './components/WarningBar/WarningBar.recipe';
import { calendarRecipe } from './dates/Calendar.recipe';
import { pickerFieldRecipe } from './dates/PickerField.recipe';
import { sanIconRecipe } from './icons/SanIcon.recipe';
import { loadingAreaRecipe, sanSkeletonRecipe } from './loading/SanSkeleton.recipe';
import { appShellRecipe } from './layouts/AppShell/AppShell.recipe';
import { authLayoutRecipe } from './layouts/AuthLayout/AuthLayout.recipe';
import { detailPageRecipe } from './layouts/DetailPage/DetailPage.recipe';
import { settingsPageRecipe } from './layouts/SettingsPage/SettingsPage.recipe';
import { accountRecipe } from './patterns/Account/Account.recipe';
import { confirmDialogRecipe } from './patterns/ConfirmDialog/ConfirmDialog.recipe';
import { dataTableRecipe } from './patterns/DataTable/DataTable.recipe';
import { formDialogRecipe } from './patterns/FormDialog/FormDialog.recipe';
import { formPageRecipe } from './patterns/FormPage/FormPage.recipe';
import { googleNewcomerRecipe } from './patterns/GoogleNewcomer/GoogleNewcomer.recipe';
import { googleSignInRecipe } from './patterns/GoogleSignIn/GoogleSignIn.recipe';
import { importDialogRecipe } from './patterns/ImportDialog/ImportDialog.recipe';
import { jobDialogRecipe } from './patterns/JobDialog/JobDialog.recipe';
import { notificationsRecipe } from './patterns/Notifications/Notifications.recipe';
import { pageHeaderRecipe } from './patterns/PageHeader/PageHeader.recipe';
import { sanFormRecipe } from './patterns/SanForm/SanForm.recipe';
import {
  statementHeaderRecipe,
  statementPrintRecipe,
  statementRecipe,
} from './patterns/Statement/Statement.recipe';

// Every recipe of the kit under the key its component reads from the system.
// An app restyles a component by registering its own recipe under the same
// key (see the Theming page of the docs). Keys start with `san` so they never
// replace one of Chakra's own recipes.
//
// scripts/check-components.mjs fails when a component's recipe is missing
// here; src/system.test.ts fails when a key a component reads is missing.

export const slotRecipes = {
  sanStatusBadge: statusBadgeRecipe,
  sanEmptyState: emptyStateRecipe,
  sanCodeBlock: codeBlockRecipe,
  sanStat: statRecipe,
  sanBarChart: barChartRecipe,
  sanThemeSwitch: themeSwitchRecipe,
  sanLanguageSwitch: languageSwitchRecipe,
  sanToast: toastRecipe,
  sanSearchInput: searchInputRecipe,
  sanMoneyInput: moneyInputRecipe,
  sanConfirmDialog: confirmDialogRecipe,
  sanDataTable: dataTableRecipe,
  sanPageHeader: pageHeaderRecipe,
  sanNotifications: notificationsRecipe,
  sanAccount: accountRecipe,
  sanAppShell: appShellRecipe,
  sanLoadingArea: loadingAreaRecipe,
  sanForm: sanFormRecipe,
  sanFormDialog: formDialogRecipe,
  sanFormPage: formPageRecipe,
  sanJobDialog: jobDialogRecipe,
  sanFormAlert: formAlertRecipe,
  sanStepBar: stepBarRecipe,
  sanCodeInput: codeInputRecipe,
  sanPasswordInput: passwordInputRecipe,
  sanTermsCheckbox: termsCheckboxRecipe,
  sanResendCode: resendCodeRecipe,
  sanGoogleSignIn: googleSignInRecipe,
  sanImportDialog: importDialogRecipe,
  sanGoogleNewcomer: googleNewcomerRecipe,
  sanAuthLayout: authLayoutRecipe,
  sanPickerField: pickerFieldRecipe,
  sanCalendar: calendarRecipe,
  sanDatePicker: datePickerRecipe,
  sanTimePicker: timePickerRecipe,
  sanDateTimePicker: dateTimePickerRecipe,
  sanDateRangePicker: dateRangePickerRecipe,
  sanWarningBar: warningBarRecipe,
  sanSummaryTiles: summaryTilesRecipe,
  sanQuickFilter: quickFilterRecipe,
  sanFactList: factListRecipe,
  sanDetailPage: detailPageRecipe,
  sanSettingsPage: settingsPageRecipe,
  sanStatement: statementRecipe,
  sanStatementPrint: statementPrintRecipe,
  sanStatementHeader: statementHeaderRecipe,
};

// recipes holds the one-part recipes.
export const recipes = {
  sanIcon: sanIconRecipe,
  sanSkeleton: sanSkeletonRecipe,
  sanAvatar: avatarRecipe,
  sanBackButton: backButtonRecipe,
  sanBusyButton: busyButtonRecipe,
  sanCountBadge: countBadgeRecipe,
};
