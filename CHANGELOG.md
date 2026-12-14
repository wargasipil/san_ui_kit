# @wargasipil/san-ui-kit

All notable changes to this package. Versions follow [Semantic Versioning](https://semver.org); while the version is
0.x, a breaking change is a minor bump. New entries are written from the changesets in `.changeset/` when a version
is made (`npx changeset version`); pending changes are there until then.

## 0.3.0

### Minor Changes

- Dashboard, analytics, settings, profile and import.
  
  - `BarChart`: a plain SVG bar chart for dashboards: bars, the period before as a dashed line, a second figure as a
    solid line, an optional axis and legend, a skeleton while loading, and a hidden table with the numbers for screen
    readers.
  - `SettingsPage` (`Root`, `Card`, `Row`, `UnsavedBar`): a settings page with a grouped section menu (on phones the
    section list with each section's current value, a section full screen), cards of label + help / control rows, a
    danger card, and the page-level "n unsaved changes" bar with Discard / Save; `countChanges` and `useUnsavedGuard`
    ask before leaving with unsaved changes.
  - `ConfirmDialog` / `confirm()` take `confirmText`: the red button works only after the user types that text.
  - `ImportDialog`: one three-step import (Choose file, Check, Result) for every kind of record, large on desktop and
    full screen on phones; the app reads and checks the file, the dialog shows new / update / error rows under chips and
    imports only the good ones.
  - Five app examples in the docs: Shop dashboard (owner and cashier, with a role switch), Analytics (daily, products,
    users), Shop settings, My profile and Import.
  - Guidelines: Dashboards and analytics, Settings pages (section 5) and Importing (section 6).
- Detail pages: each tab's content now sits in a white card next to the tabs.
  
  - `DetailPage.Panel` draws its content in a card (the `surface` colour, a 1 px border, rounded like the other cards,
    slimmer padding on phones) with a title row: the title, a new optional `count` (small and muted) and the `actions` on
    the right, which wrap under the title on narrow cards. Tables inside stay open; a `FactList` inside the card drops its
    own box, so no card sits in a card. Guidelines section 5, "Detail pages", rule 2 says so.
  - Tab counts follow the reader's number format (1.284 in Indonesian); `tabCountText(count, lang)` is exported.
  - `FactList` parts carry `data-scope="fact-list"` and `data-part` (root, title, list), so a container can restyle them.
  - `FormDialog` takes `secondaryAction` (`{ value, label }`): a second, outline way to save ("Save as request") between
    Cancel and Save on desktop, a full-width button under the fields on phones. `onSubmit` gets `action` ('save' or that
    value); Enter in a field still means Save, and only the pressed button shows the spinner. Guidelines "Creating
    things", rule 2.
  - Docs: a new Warehouses example (list, detail page with the tab cards, Move stock dialog with FEFO batches and save
    as request, Add warehouse), and a "Tab card" section on the Detail page docs. Examples whose panels held their own
    boxes (cash count and reconcile, user access) now draw them open.
- List pages: the list sits in one white card on the grey page.
  
  - `DataTable.Root` now draws a card (the `surface` colour, a 1 px border, rounded like the other cards, 14 px padding)
    around everything in it: the toolbar, filter chips, the table and the pagination. The table inside stays open; its
    row lines run to the card's sides and its first column lines up with the toolbar. The page title and main action
    stay outside, on the grey. Guidelines section 6, rule 1 says so.
  - New `surface` prop (`'card' | 'plain'`) and `DataTableSurface` (sets the default for the tables inside it). Inside
    `DetailPage.Panel` tables are `'plain'` by themselves, so no card sits in a card; wrap your own cards and dialogs
    in `<DataTableSurface value="plain">` or set `surface="plain"`.
  - Phones are unchanged: the rows stay cards of their own on the page, with no card around them.
  - The root carries `data-scope="data-table"`, `data-part="root"` and `data-surface`.
  - Docs: a "The card" section on the DataTable page; the DataTable and loading examples show on the page colour.
- AppShell: a menu item's optional `shortLabel` is shown under its icon in the phone's bottom bar, so long page names are not cut off.
- Phone shell: page title in the top bar, round add button, bottom action bars, phone list filters.
  
  - `AppShell`: on phones the top bar shows the page title (bell, title, actions; a back arrow on child pages) and the
    page's own `PageHeader.Title` hides there. New `AppShell.Page` prop `title` (default: the menu item's name; `false`
    keeps the page's own heading). The bottom bar's menu button is solid brand; the two side items share one fixed
    width and a long name ends with an ellipsis.
  - `AppShell.PageActions`: new props `phone` (`'auto' | 'fab' | 'top' | 'bar'`) and `others`. On phones an add action
    on a list page becomes a round solid + button above the bottom bar; a child page hides the bottom bar and shows a
    bottom action bar with at most two buttons (main solid right, one fast action outline left), the rest in "...".
    New helpers `phoneActionPlace`, `phoneActionSplit`, `hasActionBar`, `pageTitleText`.
  - `DetailPage.Header` actions inside AppShell go to the same bottom action bar on phones.
  - `FormPage` and `FormDialog` on phones: a back arrow cancels, and a bar at the bottom holds an optional `summary`
    line plus at most two buttons (the secondary action left, Save right). New `summary` prop on `FormPage.SaveBar` and
    `FormDialog`, also shown on desktop. New helper `formPagePhoneButtons`.
  - `QuickFilter`: new prop `phone` (default `'auto'`): on phones one status button with the current status and its
    count opens a bottom sheet with every status.
  - `DataTable.FilterSheet` and `DataTable.FilterSheetSection`: a phone-only filter button with a count badge whose
    bottom sheet holds the app's sections, the sort, extra actions and Reset / Done. A sortable column without a name
    is left out of the sort list. New icon meaning `icons.filters`.
  - `StatementHeader`: its phone title hides when the app's top bar shows the page title.
  - Guidelines section 5 (phone layout, actions, detail pages) and section 6 (phone toolbar, status button, forms) and
    every example follow the new phone shell.
- Purchasing and stock examples.
  
  - `DataTable` columns take two more phone card roles: `card: 'value'` puts the row's main number (a total, a price)
    bold at the end of the card's title line, above the badges, and `card: 'action'` puts the row's main action under
    the card as a full-width row (pressing it does not open the row; an empty cell leaves no row).
  - Three app examples in the docs: Purchase orders (list with the fast button that follows the status, the PO document
    with its five-step track, Create PO with stock, weekly sales and agreed-price hints, Receive goods with batch and
    expiry per line, Pay), Price agreements (grouped by supplier, New agreement with duplicate lines blocked) and
    Batches, counts & movements (expiry chips and Dispose, a stock count with live differences and a summary before the
    stock is adjusted, the movements with their documents). The Suppliers example links its POs, bills and agreed
    prices to them, and the Warehouses example links its stock tabs to the new pages.
  - The Orders and Prescriptions examples' phone cards follow the new roles; the Cashier keeps its payment block in
    view at 1280 x 720 and shows the amount paid under a plain label.
  - Guidelines section 6: a list's phone card (title and main number, then code and status, then the main action).
- Selling parts and examples.
  
  - New `QuickFilter`: quick status chips with counts under a list's toolbar (a radio group; arrows, Home and End move
    between chips; a `tone: 'action'` count shows in amber).
  - New `DetailPage.Document` and `DetailPage.Card` for documents (a sale, a prescription): one page without tabs, the
    lines on the left, payment and information on the right, each part a white card with its title row. Panels now draw
    the same card.
  - `FormPage.SaveBar` takes a `secondaryAction` (another way to save, such as "Save draft"); `onSubmit` gets its value
    as `action`. A form without `FormPage.Nav` uses the whole width.
  - Three app examples in the docs: Cashier (a full-screen work mode), Orders and Prescriptions; guidelines gain
    "Work modes" (section 5), quick status chips (section 6) and the save bar's secondary action.

## 0.2.0

### Minor Changes

- Add `MoneyInput`, group heading rows in `DataTable`, and the Cash & bank example.
  
  - `MoneyInput`: a field for an amount of money with "Rp" before it. The digits are grouped as you type (12.000.000
    in Indonesian, 12,000,000 in English), the caret stays next to the digit it was at, Backspace over a separator
    removes the digit beside it, and the value is a whole number (or `null`), with a hidden input for form submits.
    The helpers `formatMoney`, `parseMoney`, `moneyText` and `reformatMoney` show and read amounts the same way.
  - `DataTable` takes `groups` (`of`, `order`, `label`): a heading row per group in the table and a heading above
    each group's cards on phones; sorting and search work inside each group. `groupRows` and `groupStarts` are
    exported for custom tables. New recipe slots `groupCell` and `cardGroup`.
  - Docs: a MoneyInput page, a Groups section on the DataTable page, two new guidelines in "Data and actions", and the
    Cash & bank example (accounts grouped by type with totals, an account's summary and statement with a running
    balance, reconciling a bank balance, counting a cash drawer, and the Move money and Record transaction dialogs).
    The pharmacy examples' sidebar gains "Cash & bank".
- Add `FormPage` and tree rows in `DataTable`.
  
  - `FormPage` (`Root`, `Nav`, `Section`, `SaveBar`): a big form on its own page. Section cards register themselves
    in a list on the left (the section in view lights up; optional ones say so; a section with errors is red with its
    count), and a save bar is stuck to the bottom with "Unsaved changes", Cancel, "Save and add another" (when
    `onSaveAndNew` is given) and Save. `onSubmit` locks the form while it runs (the pressed button shows only a
    spinner), shows an error toast when it fails, and when it returns `false` the page goes to the first section with
    errors. Below `md` the form is full screen with Cancel and Save in its top bar and the sections as chips. Recipe
    `sanFormPage`; helpers `firstErrorSection`, `errorTotal`, `formPageLayout`; hook `useFormPage`.
  - `DataTable` takes `tree` (`parentOf`, `defaultExpanded`, `expanded`, `onExpandedChange`): rows nest under their
    parent, indented per level, with a chevron that folds a parent open and closed. Siblings sort within their parent,
    search keeps each match's ancestors (open while searching), pages count top-level rows, and phones show the same
    tree as indented cards with a rail per level. The pure helpers (`flattenTree`, `withAncestors`, `collapseTree`,
    `pageTree`, ...) are exported. New recipe slots `treeCell`, `treeContent`, `treeToggle`, `treeSpacer`.
  - Docs: a FormPage page, a "Tree rows" section on the DataTable page, guidelines rule 5 in "Creating things" and a
    tree guideline in "Data and actions".

### Patch Changes

- Examples: categories, users.
  
  - Docs: a new pharmacy example built from the kit's parts. **Categories** (Inventory > Categories): the list is a
    `DataTable` `tree` of groups and their sub-categories (two levels, the first two groups open) with each category's
    description and medicine count, a group's count being its own medicines plus its sub-categories'; a detail page
    with Summary, Medicines and (on a group) Sub-categories tabs; an Add / Edit category dialog whose parent is a group
    or none. Archive is refused, with the number of medicines or sub-categories to move first, while the category is
    not empty. **Users** (Users): an open table of staff accounts with role badge, branch, last sign-in (a green dot
    while online) and status, filtered by role, branch and status; a detail page with Summary, Role & access (a
    read-only matrix of what each role may do, the user's role column tinted), Password & sessions (sign out one device
    or all) and Activity; an Add / Edit user dialog with an email check, a role select that describes each role, and an
    invitation by email or a temporary password. The owner's account cannot be deactivated. Everything is made up and
    kept in memory.
- examples: products list and add form
  
  - Docs: a new pharmacy example, **Products** (the sidebar's Products, titled "Medicines"). The list: the count,
    Import (a note for now) and Add medicine, a search by name, SKU or barcode, a filter (category group or
    sub-category, low / out of stock, expiry within 3 months) with chips, and an open table with the stock badges (Low,
    Out) and the nearest expiry with a badge (red under a month, amber for one or two months). The add / edit page is
    built by `FormPage`: Information (photo, name, optional SKU made from the name, category, barcode), Units & prices
    (unit rows that grow and shrink; a bigger unit may not be cheaper than the units it holds), optional Opening stock
    with the `DatePicker`, Manufacturer & supplier, and Label & barcode (Prescription only follows the category). The
    section list counts each section's errors; Cancel asks first when something changed. Everything is made up and
    kept in memory.
  - Docs: links to a product's page (`productHref`) now open the Product detail example.
- Examples: suppliers, customers.
  
  - Docs: two new pharmacy examples built from the kit's parts. **Suppliers** (Inventory > Suppliers): a list with
    three summary tiles (owed, past due, open POs), a debt column coloured by due state and a fast Pay button only on
    the rows that owe; a detail page with overdue-bill warnings, Orders (PO), Bills & payments and Medicines & prices
    tabs; Add / Edit supplier and Pay bills dialogs (`MoneyInput`, `DatePicker`). **Customers** (a new Customers menu
    item): a list sorted by the latest purchase with BPJS / NPWP badges and a "Needs attention" column; a detail page
    with an allergy warning taken from the customer's note, Purchases, Prescriptions and Owed tabs; Add / Edit
    customer (BPJS and NPWP number checks) and Receive payment dialogs. Everything is made up and kept in memory.

## 0.1.1

### Patch Changes

- DataTable is now an open table, as the guidelines describe: no border, rounded box or surface around it, small
  uppercase column headings in the muted colour, no filled header row, and rows divided by thin lines on whatever is
  behind the table. The heading of the column the table is sorted by shows in the brand colour. `SortHeader` takes the
  same heading look, so a custom table with sortable headers matches. The phone card list is unchanged.

## 0.1.0

First version published to npm (beta: the API can still change in 0.x minors).

### Since the first draft

Restructure the kit into layers, parts and recipes. This changes the API of most components (the kit is 0.x, so this
is a minor bump).

**Layers.** The source is now `src/theme` -> `src/components` -> `src/patterns` -> `src/layouts`, one folder per
component (`X.tsx`, `X.recipe.ts`, `X.stories.tsx`, `index.ts`). A lower layer never imports a higher one; a unit
test enforces it.

**Parts.** Multi-part components are built from parts, like Chakra's own:

- `AppShell` parts replace the `AppShell` props (`appName`, `icon`, `nav`, `activeId`, `onNavigate`, `headerRight`,
  `showThemeSwitch`, `showLanguageSwitch`, `sidebarFooter`); see the standard layout entry for its parts. `NavItem`
  is gone; the menu is a tree passed to `AppShell.Root`.
- `PageHeader.Root`, `.Back`, `.Title`, `.Description`, `.Actions` replace the `PageHeader` props.
- `EmptyState.Root`, `.Indicator`, `.Title`, `.Description`, `.Actions` replace the `EmptyState` props.
- `DataTable.Root` (the standard layout when it has no children), `.Toolbar`, `.Search`, `.Loading`, `.Actions`,
  `.SelectionInfo`, `.DeleteSelected`, `.DeleteAll`, `.Table`, `.Pagination` replace `DataTable`; `useDataTable()`
  gives custom parts the table's state. `initialSort` is now `defaultSort` (with `sort` / `onSortChange`),
  `defaultSelected` / `onSelectionChange(keys)` are now `defaultSelection` / `selection` /
  `onSelectionChange({ selection })`, the page and the search text can be controlled too, `toolbar` and `empty` moved
  to parts.

**Prop rules.** `size` is `sm` / `md` / `lg` everywhere, Chakra style props and `ref` pass through to the root,
controlled values are `value` / `defaultValue` / `onValueChange` (details objects, as in Chakra). `ConfirmDialog`
takes `open` / `defaultOpen` / `onOpenChange({ open })` and `description` instead of `message`. `ThemeSwitch` and
`LanguageSwitch` take `value` / `onValueChange` to be controlled. Every component with built-in texts takes a
`translations` prop; the new kit text `confirm.close` names the dialog's close button.

**Recipes.** Every component's looks are a recipe registered in the kit's system under a `san*` key (`slotRecipes`,
`recipes`); an app restyles a component by registering a recipe under the same key. New exports: `slotRecipes`,
`recipes`, `tokensConfig`, `useSlotStyles`, `useRecipeStyles`, `useTexts`, the `*Texts` maps and `*Translations`
types.

**Entries.** New entry `@wargasipil/san-ui-kit/theme` with the colours, contrast helpers and colour mode functions,
without React or Chakra.

**Tooling.** Changesets (CI checks a pull request has one), an export list in `etc/exports.txt` checked by
`npm run exports:check`, and the per-component checklist `npm run check:components`, both run in CI.

Add the standard desktop and phone layout, with notifications and an account page. This changes the API of
`AppShell` (the kit is 0.x, so this is a minor bump).

**AppShell.** The shell is now driven by one menu tree passed to `AppShell.Root` (`menu`, `value` / `defaultValue` /
`onValueChange`, `account`). Its parts are `AppShell.Root`, `.TopBar`, `.Brand`, `.Search`, `.Sidebar`, `.Main`,
`.Page`, `.PageActions` and `.BottomBar`; `.Header`, `.MenuButton`, `.HeaderActions`, `.Nav`, `.NavItem` and
`.SidebarFooter` are gone (the sidebar's children now sit at its foot). Each part is its own file.

- Desktop (from `md`): the sidebar collapses to icons (`sidebarCollapsed` / `defaultSidebarCollapsed` /
  `onSidebarCollapsedChange`, kept in `localStorage` under `sidebarStorageKey`); from `md` to `lg` it starts
  collapsed. The top bar holds the brand, a search, the notification bell, the theme and language switches and the
  account menu (the person icon in a soft brand circle).
- Phones (below `md`): a bottom bar with exactly three items: the current page, the menu (a soft brand button opening
  a bottom drawer with every item and a search box) and the account (the person icon and "Account", opening the
  Account page). The top bar shows the app icon (a back arrow on child pages) and the bell on the left, the search
  and the page's actions on the right, all in brand indigo; it has no page title. The bar hides on pages with
  `bottomBar={false}` and while the on-screen keyboard is open, and keeps the iPhone safe area.
- `AppShellAccount` is `{ name, subtitle, avatar, href / onOpen, notificationsHref / onNotificationsOpen, onSignOut }`;
  `detail`, `profileHref`, `onProfile` and `items` are gone, and so is the phone's account sheet.
- The menu is nested two levels deep with only one parent open at a time; the current page's parent opens by
  itself; the drawer's search shows matches from every parent with their parent above them. The logic is exported
  as pure functions (`normalizeMenu`, `findMenuItem`, `parentOf`, `toggleParent`, `openAfterNavigate`,
  `searchMenu`, `highlightParts`, `menuPages`).
- `AppShell.Page` sets the content width (`full`, `detail` 960 px, `form` 720 px or any length), marks child pages
  (`back`) and the Account page (`account`). `AppShell.PageActions` shows a page's main action and "..." menu in
  place from `md` and in the top bar on phones.

**Notifications** (new pattern, replacing the unreleased `NotificationBell` folder): `NotificationBell` (a red
number badge, "99+" above 99, hidden at 0; a panel on desktop, the Notifications page on phones),
`NotificationPanel`, `NotificationsPage` (Mark as read, All / Unread tabs, items grouped by Today, Yesterday and
dates, "All caught up") and `NotificationRow`, fed by the app through `items`, `unreadCount`, `onMarkRead`,
`onMarkAllRead` and `onOpen`. Items take `detail`, `source`, `date`, `time`, `status` and `icon`.

**Account** (new pattern): `AccountMenu` (desktop: profile, Account, Notifications, Theme and Language with their
values, Sign out) and `AccountPage` (profile card, Appearance with a Light / Dark / System control and ID / EN,
a switch per notification type, the app's rows, Sign out after a confirm).

**New components:** `Avatar` (the person icon in a soft brand circle, or a photo; never initials), `BackButton`,
`SearchInput` and `CountBadge`.

**DataTable on phones.** Below `md` the table becomes a list of cards. Columns take `card` (`'title'`, `'meta'`,
`'badge'`, `'hidden'`); sorting moves into `DataTable.SortMenu`; selection keeps its checkboxes, with the bulk
actions in a bar above the app's bottom bar. `view` (`'auto'`, `'table'`, `'cards'`) chooses; `cardRoles` is the
pure helper behind it.

**Texts.** New kit texts `nav.menu`, `nav.search`, `nav.noResults`, `nav.collapse`, `nav.expand`, `nav.more`,
`nav.top`, `search.*`, `account.*`, `notifications.*`, `table.sort`, `table.sortMenu`, `table.sortAsc`,
`table.sortDesc`; `theme.system` reads "Sistem" in Indonesian; `nav.open` and `nav.close` are no longer used by the
kit.

**File size check.** `npm run check:components` now also warns about source files above 250 lines and fails above
400 (tests, stories and the dictionaries excepted), with exceptions listed in `etc/file-size-allow.json` with a
reason and an end date.

Add the icon standard: `icons`, a map of one flat Lucide icon per meaning, and `SanIcon`.

- `icons` maps each meaning to its Lucide icon (`icons.run`, `icons.delete`, `icons.notification`, `icons.passed`,
  …), typed so a misspelt name fails the type check. `iconGroups` and `iconNames` list the names; `IconName`,
  `IconGroup` and `LucideIcon` are the types.
- `SanIcon` draws a map icon (`name`) or any Lucide icon (`icon`) through Chakra's `Icon` at the kit's sizes (`sm`
  16 px, `md` 20 px, `lg` 24 px, `inherit` 1em), in the text colour unless a token is given, hidden from screen
  readers unless it has a `label`. Its looks are the new `sanIcon` recipe.
- Every kit component now takes its icons from the map. Visible changes: the table's sort marks are arrows (as in the
  phone's sort menu) instead of chevrons, and the `pending` status icon is a dashed circle instead of a clock.
- `DataTable` is split into one file per part (`DataTable/parts/`); its public API is unchanged.
- A new Icons page in the docs (the flat style rule, the searchable map, using icons outside the map, proposing a new
  entry) and a Foundations/Icons story.

Add the loading states: skeletons, busy buttons and forms, the long-job window and error toasts with "Try again"
(the "Loading" rules of the guidelines).

- A new bottom layer, `src/loading`: `useLoadingState(loading)` gives every loader the same timing (nothing under
  0.3 s, at least 0.4 s once shown, a "Still loading… slow connection?" line after 10 s, `timedOut` after 30 s);
  `createLoadingTimer` is the same state machine without React; `LoadingTimingContext` changes the timing.
  `SanSkeleton` (line, lines, block, circle, pill) and `LoadingArea` build skeletons for app pages. `withTimeout`
  ends a load after 30 s with a `LoadTimeoutError` (code `TIMEOUT`). `useBusyAction` runs an action once at a time;
  `useFormBusy` tells a field that its form is submitting. New recipes `sanSkeleton` and `sanLoadingArea`.
- `loading` now draws a skeleton in the part's own shape, after 0.3 s, also over data already shown: `DataTable`
  (rows on desktop, cards on phones), `Stat` (new `loading`; `value` is optional), `NotificationPanel`,
  `NotificationsPage` and `NotificationBell` (new `loading`), `AccountPage` (new `loading`; `account` is optional
  while loading).
- `BusyButton`: disabled at once, only a spinner after 0.3 s, its width kept, `aria-busy` and the action's name; busy
  while the promise of its `onClick` runs, while its `SanForm` submits, or from `busy`. New recipe `sanBusyButton`.
- `SanForm`: a form that locks every field and button inside (one native `<fieldset disabled>`) while its
  `onSubmit` promise runs, submits once, and on a rejection unlocks and shows the error toast. New recipe `sanForm`.
- `JobDialog`: the blocking window of a long job (spinner and title, "Do not close this page.", a bar with the amount
  or the step and the time left, optional Cancel); Escape and outside clicks do not close it and the browser asks
  before leaving the page; a failed job closes it and shows the error toast. New recipe `sanJobDialog`.
- `notify.loadError` (stays until "Try again" or close) and `notify.failed` (8 s): error toasts with the message, the
  short code and the time ("HTTP 503 · 14:02") and "Try again". `errorCode`, `errorMessage`, `codeLine`,
  `ERROR_TOAST_MS` are exported. Toasts sit above AppShell's bottom bar on phones. New kit text `toast.retry`.
- Visible changes: `ConfirmDialog`'s confirm button is a `BusyButton`; a rejected `onConfirm` now shows the error
  toast instead of a line inside the dialog (kit text `confirm.failed` lost its `{error}` placeholder and the recipe
  its `error` slot). `DataTable.Loading` (the small toolbar spinner) is removed, and with it the `spinner` and
  `loadingState` slots of `sanDataTable`. Chakra's `fg.error` (field error texts) is red 700 / red 400 so it passes AA
  contrast on the kit's page and surface colours.
- New kit texts in English and Indonesian: `loading.*`, `busy.label`, `form.failed`, `job.*`, `toast.retry`.
- Docs: a new Loading page (the rules with live examples) and BusyButton, SanForm and JobDialog pages; stories for
  each in light and dark, phone and desktop.

Add the sign-in pages: `AuthLayout` and the parts for login, register, forgot password and Google sign-in.

- `AuthLayout` (layout): the frame of the sign-in pages without the app shell: a centred card of about 400 px on
  desktop and tablet, the same content full width on phones with the footer at the bottom; the language and theme
  switches at the top right, an optional back arrow at the top left; `logo`, `title`, `subtitle`, `icon` (a centred
  heading), `progress` (a StepBar) and `footer`. New recipe `sanAuthLayout`.
- `FormAlert`: a message at the top of a form in the status palettes (error, warning, success, info). An error is
  announced and moves the focus to the first invalid field, else to itself, once the form unlocks. `FormErrorFocus`,
  `focusFirstError` and `useErrorFocus` do the same for field errors. New recipe `sanFormAlert`.
- `PasswordInput`: show/hide with an eye button whose label says what it does, an optional four-segment strength bar
  and a live rule checklist (`passwordStrength`, `defaultPasswordRules`, `checkPasswordRules`,
  `passesPasswordRules`). New recipe `sanPasswordInput`.
- `CodeInput`: Chakra's PinInput set up for one-time codes (one box per digit, paste fills all, digits only,
  `inputmode` numeric, `autocomplete` one-time-code), with `value` as a string and `onComplete`; helpers
  `codeDigits`, `digitBoxes`, `codeValue`, `isCodeComplete`, `maskEmail`. New recipe `sanCodeInput`.
- `ResendCode` (the resend countdown, then a busy "Resend code"), `StepBar` (a step progress bar) and `TermsCheckbox`
  (the terms box with its links; `fillParts`). New recipes `sanResendCode`, `sanStepBar`, `sanTermsCheckbox`.
- `GoogleSignIn` (pattern): an "or" divider and Google's own button through Google Identity Services, in the kit's
  language and colour mode; nothing renders and no script loads without a client ID; it hides itself when the script
  is blocked (`onUnavailable`); `onCredential(idToken)` with a busy spinner and an error alert; optional One Tap; the
  app's other ways in as children. `loadGoogleIdentity`, `googleButtonWidth`, `GOOGLE_SCRIPT_URL`. New recipe
  `sanGoogleSignIn`.
- `GoogleNewcomer` (pattern): "Complete your account" for a new Google account (the verified email locked, the name
  editable, app fields, terms, no password). New recipe `sanGoogleNewcomer`.
- New icons in the map: `signIn`, `email`, `password`, `showPassword`, `hidePassword`.
- New kit texts in English and Indonesian: `auth.*`, `password.*`, `otp.*`, `step.label`, `resend.*`, `terms.*`,
  `google.*`.
- Docs: a page per part, and the login, register, forgot password and "Complete your account" pages as live examples
  on the AuthLayout page; stories for each part in light and dark.

Add the date and time pickers: `DatePicker`, `TimePicker`, `DateTimePicker` and `DateRangePicker`.

- One field per picker that shows the value (`Fri, 18 Dec 2026`, `Jum, 18 Des 2026`, `… · 20:00`,
  `14 Nov – 13 Dec 2026`) and takes typing, day first (`30/6/26`, `18-12-26`, `18.12.2026`, `181226`, `18/12` for this
  year, `18/12 2010`, `1/12-13/12`, `2010`), with a live line under it ("Becomes Tue, 30 Jun 2026 · Enter to use") and
  errors that say why ("June only has 30 days", a blocked day, out of range). The line is a polite live region.
- Desktop: a popup under the field. Phones (below `md`): a bottom sheet with large days, the field's label as title
  and a Choose / Apply button.
- The calendar is Chakra's DatePicker (Ark UI) in inline mode with the kit's looks: Monday first, Sundays and the
  app's `holidays` red, today outlined, the chosen day solid brand, days outside `min` / `max` or refused by
  `isDateUnavailable` faded and not selectable; "Today" and "Clear" under it.
- `TimePicker`: an hour column and a minute column (24-hour, `step` 5 by default, or 1, 15, 30; `min` / `max`), with
  arrows, Home / End, Page Up / Down, Left / Right between the columns and Enter.
- `DateTimePicker`: one field and one picker; on desktop the calendar with the columns beside it, on phones the
  calendar with a time row (`[20] : [00]`, each box opens its column).
- `DateRangePicker`: quick choices (Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This year,
  Custom; `presets` replaces them), two months on desktop and one with chips on phones, the summary
  "14 Nov – 13 Dec 2026 · 30 days", Cancel / Apply. An end chosen before the start is swapped.
- Values: `DateValue` + ISO day for a day, `[DateValue, DateValue]` + ISO days for a range, `"20:10"` for a time, a
  `Date` + ISO string with the user's offset for a date with a time; `name` adds a hidden input for plain forms.
- New dates layer (`src/dates`) with public helpers: `formatDate`, `formatDateTime`, `formatRange`, `formatMonth`,
  `formatShortDate`, `parseDateText`, `parseTimeText`, `parseDateTimeText`, `parseRangeText`, `isoDate`,
  `fromIsoDate`, `isoDateTime`, `toDateValue`, `toLocalDate`, `fromLocalDate`, `todayOf`, `addDays`, `addMonths`,
  `daysBetween`, `weekday`, `defaultRangePresets`, `dateNames`.
- New recipes `sanPickerField`, `sanCalendar`, `sanDatePicker`, `sanTimePicker`, `sanDateTimePicker`,
  `sanDateRangePicker`; new kit texts `picker.*` in English and Indonesian.
- Docs: a page per picker with live desktop and phone examples, and a "Dates and times" page (display, typing, the
  values to send to a server, the helpers).

Docs: an Examples menu of whole app pages, a Guidelines page, and demo texts in both languages.

- **Examples** (new group in the docs navigation): a list page (DataTable with search, sort, pages, selection, bulk
  delete and the empty and no-match states), a detail page (back link, status badge, Stat tiles, sections, delete
  with `confirm()`), a settings form (grouped fields, validation messages, save with a toast, an unsaved-changes
  guard), a dashboard (Stat tiles, a chart in the chart colours, recent activity), an empty first run (EmptyState
  guiding the first action) and a sign-in page (AuthLayout, no app shell). Each runs live in a frame with a Desktop
  (1280 px) / Mobile (390 px) switch, follows the site's theme and language, and shows all its files, copyable, as
  the template an app page starts from. They use only the kit's public API, Chakra UI, React and Lucide.
- **Guidelines** page, right after the introduction: `docs/guidelines.md` rendered from the file itself, with links
  to its sections. Linked from the README and CONTRIBUTING.md.
- Demo texts of the stories and the docs examples now go through the i18n (`fixtures/storyMessages.ts`,
  `docs/src/demoMessages.ts`, each example page's `messages.ts`), so the Indonesian stories and pages no longer mix
  in English (for example the loading story's error toast). A docs test fails on an English text written in an
  example's code.
- No change to the library's API or looks.

Add the detail page: `DetailPage`, `WarningBar`, `SummaryTiles` and `FactList`, and a Product detail example.

- `DetailPage` (layout), built from parts: `Root` (the tab tree and the tab on show: `value` / `defaultValue` /
  `onValueChange`, so an app can keep the tab in the URL), `Header` (back link, picture or icon, title, status badge,
  one identifying line, the actions: one solid main action, others outline, the rest in a "..." menu), `Warnings`,
  `Tabs` and `Panel`. From `md` the tabs are grouped vertical tabs in the rail style (a thin line, the selected tab's
  piece of it in brand, brand bold label, no fill; flat icons; uppercase group headings; counts on the right, amber
  when the tab needs action). Once the header scrolls away a one-line header sticks at the top and the rail stays in
  place. On phones the tabs are one row of scrolling chips under the name (the selected chip in the brand's soft fill,
  scrolled into view, the row sticky under the top bar), and inside AppShell the main action and the "..." menu sit
  in the top bar. Tabs and actions an app leaves out do not render (roles hide, never disable); a value for a hidden
  tab shows the first tab. Helpers `tabSections`, `flatTabs`, `resolveTab`, `countTone`, `warningsForTabs`,
  `compactShown`, `chipScrollLeft`. New recipe `sanDetailPage`.
- `WarningBar`: what needs action on one thing, in one bar: red when any warning is urgent, amber when all are soon,
  the most urgent first, "+N more" opens the rest; each warning links to where it is dealt with. `sortWarnings`,
  `splitWarnings`, `topSeverity`. New recipe `sanWarningBar`.
- `SummaryTiles` (`Root`, `Tile`, `Sparkline`): 2 to 4 tiles of a summary tab, each a label, a big value and one line
  of context, with an optional tone and a small sparkline; `sparklinePoints`. New recipe `sanSummaryTiles`.
- `FactList`: label and value rows as a description list, with an optional title. New recipe `sanFactList`.
- `AppShell` sets `--san-top-bar-height` (3.5rem), so parts can stick right under its top bar.
- New kit texts in English and Indonesian: `detail.*`, `warning.*`.
- Docs: pages for DetailPage (the detail page rules with live examples, the tab in the URL), WarningBar, SummaryTiles
  and FactList, and a Product detail page in the Examples menu (a pharmacy product with a role switch).
- Guidelines: section 5 "Detail pages" names its parts; rule 2 is no longer in progress.

Add the financial statements: `Statement`, `StatementHeader` and a Financial statements example; make the warning
bar compact on phones.

- `Statement` (pattern), built from parts: `Root` (the columns, the change column, which groups are folded:
  `folded` / `defaultFolded` / `onFoldedChange`), `Heading` (company, title, period line and "in Rupiah"),
  `Columns` (the table: column headings, then the rows), `Section` (an uppercase heading that does not fold),
  `Group` (foldable, its sum on the heading while folded), `Line` (an account; `onOpen` makes its amounts open the
  transactions behind them), `Subtotal` (a line above), `Total` (a double underline) and `CheckLine` (the balance
  check: green when equal, red with the difference and its column). Negative amounts in brackets, tabular figures,
  right aligned, grouped the language's way; the change column green up, red down. `Statement.Model` draws a
  `StatementModel` (the sums of subtotals and totals worked out from the lines, the balance check added).
- `StatementHeader`: the page title and description, the period kind (day / week / month / year), the period picker
  slot, the compare switch, the Final badge with a lock, Download PDF (outline) and "..." with Download Excel and
  Close period, or Reopen period (asks first; shown only when the app passes `onReopen`, for the owner).
- `Statement.Print`: the paper copy (letterhead with address and tax number, the statement, a signature block,
  Draft / Final), printed with the browser (`handle.print()`, `printStatement`, `printCss`): only the paper prints,
  on A4, with page numbers and the mark in the page margin.
- Helpers: `formatAmount`, `changeOf`, `formatChange`, `checkBalance`, `statementValues`, `flattenRows`,
  `toggleFold`, `groupIds`, `sumAmounts`; periods `periodOf`, `previousPeriod`, `periodLine`, `periodLabel`,
  `longDate`, `longRange`; Excel rows with formulas for the app's own writer `statementSheet`, `columnName`; the
  header's menu logic `headerMenuEntries`. New recipes `sanStatement`, `sanStatementPrint`, `sanStatementHeader`.
- Icons: new meanings `print`, `locked`, `unlocked` and `spreadsheet`.
- New kit texts in English and Indonesian: `statement.*`.
- `WarningBar` on phones: the warning's link and "+N more" share one line under the text, so the bar stays low; the
  touch targets still reach 44 px.
- Docs: a Statement page (the financial statements rules with live examples) and a Financial statements page in the
  Examples menu (a pharmacy's balance sheet, profit and loss, cash flow and changes in equity under a "Reports"
  sidebar parent, all four period kinds, Owner / Admin, print preview). The pharmacy examples share one app frame
  with the notification bell in the top bar (next to the back arrow on phones' child pages).

Financial statements on phones, and a print fix.

- `Statement` on phones (below `md`, screens only): one column with no sideways scroll and no fixed label column.
  Each line is the account on the left (it wraps) and the current amount on the right; with compare on, a small
  muted line under the amount names the previous period ("2025: 921.800.000", the name follows the period kind)
  and the change. Groups, the subtotal line, the double-underlined total, brackets and the balance check stay; the
  heading shrinks to the company and the period line. New helper `compareLine`.
- `StatementHeader` on phones: the title with the Final badge, then one period button ("Tahunan · 2026") that opens
  a bottom sheet with the period kind and the picker, and the compare switch. New props `periodText` (the period in
  short, for that button) and `topBarActions` (the app shows Download PDF and "..." in its top bar). Desktop is
  unchanged. New helper `periodButtonText`.
- `useStatementActions`: a statement page's actions (`pdf`, `more`; Reopen asks first) in the shape
  `AppShell.PageActions` takes.
- `AppShell.PageActions` gets `phoneOnly` (only the phone's top bar), and `AppShellAction` gets `quiet` (an outline
  button from `md`, a plain brand icon in the top bar, instead of the solid main action).
- `Statement.Print` draws a still copy, on screen too: no fold chevrons, no dotted amount links, no buttons, every
  group open; `printCss` also hides chevrons and links when a page is printed another way.
- New kit texts: `statement.periodDone`, `statement.close`.

Add `FormDialog` and a Manufacturers example.

- `FormDialog` (pattern): a small form in a dialog in the middle of the page (guidelines, "Creating things"): the
  title says what is made, an optional description line, the fields, then Cancel (quiet) and Save (solid). Below `md`
  it is a full-screen form with Cancel, the title and Save in its top bar (`fullScreen`: `'auto'`, `true` or
  `false`). `onSubmit` gets the form's `FormData`; while it runs Save shows only a spinner and the fields, Cancel, the
  close button and Escape are locked; returning `false` keeps the dialog open for validation answers next to the
  fields; a rejection unlocks the form and shows an error toast with "Try again". Focus starts on the first field.
  Helper `formDialogLayout`. New recipe `sanFormDialog`, new texts `formDialog.*` (Save, Cancel, Saving, Close, Could
  not save) in English and Indonesian.
- Docs: a FormDialog page and the Manufacturers example in the Examples menu: the list (header with "Add
  manufacturer", search, Filter with the status chip, a "..." menu with columns and export, row "..." with Archive
  that asks first, bulk archive, cards on phones), the add / edit dialog (the code is made when left empty, checks in
  the user's language, the new manufacturer's page opens after saving) and the detail page (Summary tiles and facts,
  the Medicines tab with Low / Out badges). The pharmacy examples' menu now has Inventory > Stock, Batches,
  Manufacturers, Suppliers.

### Added

Theme and provider:

- Chakra UI v3 system (`system`, `config`): indigo `brand` palette with semantic slots for `colorPalette="brand"`,
  zinc neutrals replacing `gray`, page tokens `page`, `surface`, `ink`, `ink.muted`, `border`, chart colours
  `chart.1` … `chart.8`, light and dark values, the system font.
- Dark-mode `brand.solid` of `#5f60ef`, so white text on it passes WCAG AA (4.77:1).
- Raw colour data for non-Chakra code: `brand`, `gray`, `surfaces`, `brandSemantic`, `chart`, `chartColors(mode)`,
  `statusPalette`, `fonts`; contrast helpers `contrastRatio`, `luminance`, `parseHex`.
- `SanProvider`: Chakra, colour mode (light, dark, system, kept in `localStorage`, controlled or not), language
  (English, Indonesian), the toaster and the confirm host.
- Colour mode helpers: `useColorMode`, `useColorModeValue`, `colorModeScript` (no flash before the first paint),
  `initColorMode`, `applyColorMode`, `resolveColorMode`.
- i18n: `useT` (`t`, `n` with `_one` plurals), `defineMessages` (type-checked en/id pairs), `mergeMessages`,
  `translate`, `kitMessages`.

Components:

- `AppShell`: header, sidebar navigation (a drawer on narrow screens), theme and language switches.
- `ThemeSwitch`, `LanguageSwitch`.
- `notify()` and `toast` (Chakra's toaster).
- `StatusBadge`: passed, failed, running (pulsing), warning, pending, skipped, info.
- `EmptyState`, `PageHeader`, `CodeBlock` (copy button), `Stat` (trend with good/bad direction).
- `ConfirmDialog` and the promise form `confirm()`, with async confirm that stays open on errors.
- `DataTable`: sort on every column, search, pages of about 40 rows, selection with select-all on the page, bulk
  delete and delete all (both ask first, one callback each), loading and empty states.
- `useSort` and `SortHeader` for custom tables; the pure table helpers (`sortRows`, `filterRows`, `paginate`, …).

Documentation and tooling:

- Storybook with every component state, a light/dark and en/id toolbar, the accessibility addon, and every story run
  as a Vitest browser test in light and dark mode.
- Docs site in `docs/` (Vite + React + MDX + Shiki): getting started, colours and tokens, typography, i18n and a page
  per component, each example rendered live next to its source; the site itself uses the kit.
- `docs/design.md` with the design decisions.
- Unit tests for the table logic, colour contrast, i18n dictionaries and the docs pages.
- CI on GitHub Actions: typecheck, unit tests, library build, Storybook tests, Storybook build, docs build.
- README, CONTRIBUTING, MIT license.
