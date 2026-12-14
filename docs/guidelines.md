# San UI Kit guidelines and rules

These are the rules every app built on San UI Kit follows, so that all the
apps look and behave as one product. **Rules** are required: a screen that
breaks one is a bug. **Guidelines** are the expected way; deviate only with a
reason written next to the code.

Each rule names the part of the kit that implements it. Parts marked
*(in progress)* are being built in the current 0.x releases; until they land,
follow the rule with the closest existing part.

## 1. Foundation

**Rules**

1. Every app wraps its UI in `SanProvider` and uses the kit's `system`. No
   second theme, no other component library next to Chakra UI and the kit.
2. Use a kit component when one exists for the job (status badges, empty
   states, confirm dialogs, page headers, data tables, the app shell). Build
   app-specific components from Chakra UI primitives styled with the kit's
   tokens.
3. Looks live in recipes. To change how a kit component looks in one app,
   extend the system with a recipe of the same key; never fork the component
   or restyle it with one-off inline styles.

## 2. Colour

**Rules**

1. Colours come only from tokens: `brand` (indigo), `gray` (zinc), the
   status palettes, `chart.1`-`chart.8` and the semantic tokens (`page`,
   `surface`, `ink`, `ink.muted`, `border`). No hex values in app code.
2. Status colours have one meaning everywhere: green = passed / success,
   red = failed / error, amber = warning, blue = running / info. Show a
   status with `StatusBadge`, not with a coloured text of your own.
3. `brand` is for the main action, the current selection, links and focus.
   It never means a status.
4. Every screen works in light **and** dark mode. Check both before calling a
   screen done.

**Guidelines**

- One main (solid brand) button per view; other actions are outline, ghost or
  in a "..." menu.
- Charts use `chart.1`-`chart.8` in order (`chartColors(mode)` outside React).

## 3. Typography

**Rules**

1. The system font only (`system-ui`, the platform's own); code uses the
   system monospace font. No web font files.
2. Numbers that are compared (tables, counters, money, durations) use tabular
   figures (`Stat` and `DataTable` numeric columns do this).

## 4. Icons

**Rules**

1. Icons are **Lucide** (`lucide-react`) and **flat**: the outline style at
   one stroke width. No filled, duotone, 3D or gradient icons, no other icon
   sets, no emoji used as icons.
2. Use the kit's icon map for every meaning it covers (`icons.run`,
   `icons.delete`, `icons.notification`, ...), so one action has one icon in
   every app. A meaning the map lacks may use any Lucide icon at the same
   stroke width; a meaning two apps need is added to the map (the Icons page
   of the docs says how).
3. Size and colour icons through Chakra's `Icon` and the kit's size scale
   (`SanIcon`: `sm` 16 px, `md` 20 px, `lg` 24 px, `inherit` 1em, matching
   the text sizes); icons inherit the text colour unless they show a status
   or the brand, and take colours only from tokens.
4. An app's own app icon (logo) stays in that app, in the family of a dark
   rounded square with a white line drawing; the kit does not ship app icons.
5. The one exception is a third-party sign-in button (Google): it keeps the
   provider's own logo and colours, as the provider's brand rules require.
   `GoogleSignIn` renders Google's own button and `GoogleNewcomer` Google's
   G next to the verified email; apps draw no other brand logos.

## 5. Layout

**Rules**

1. Every app uses the kit's `AppShell` with one **menu tree**, defined once
   and shared by the desktop sidebar and the phone menu drawer. The tree has
   at most two levels (parent > child).
2. Desktop (from 1024 px): a sidebar on the left (it can collapse to icons)
   and a thin top bar with the app icon and name, search, the notification
   bell, the theme and language switches and the account menu (the person
   icon in a soft brand circle).
3. Tablet (768-1023 px): the same, with the sidebar collapsed to icons.
4. Phone (below 768 px):
   - A **bottom bar with exactly three items**: left = the current page (its
     icon and name; Home on the home page), middle = the menu button (soft
     brand, never solid), right = the account (the person icon and
     "Account").
   - The menu button opens a **bottom drawer** with the whole menu tree and a
     search box. Search matches page names in the current language and shows
     each match with its parent.
   - The account opens the **Account page** (`AccountPage`): profile, theme
     (light / dark / system), language (ID / EN), a switch per notification
     type, the app's account rows and sign out (after a confirm).
   - The **top bar** holds the app icon (a back arrow on child pages) with
     the **notification bell** right next to it, then on the right search,
     the page's main action and a "..." menu, all in brand indigo. It shows
     no page title: the page content starts with its title.
   - The bell's unread count is a red number badge (hidden at 0, "99+"
     above 99); on phones the bell opens the **Notifications page**, on
     desktop a panel with the newest few.
   - The bottom bar hides on form pages that show their own Save / Cancel
     bar and while the on-screen keyboard is open, and it respects the
     device's safe area.
5. Menus: **only one parent is open at a time** (in the sidebar and in the
   drawer); the parent of the current page opens by itself; tapping a parent
   only opens or closes it. While searching, all matches show.
6. Page widths: lists and tables use the full width; detail pages are
   centred at about 960 px; forms at about 720 px.
7. Sign-in pages (login, register, forgot password) have no app shell: on
   desktop and tablet a centred card on the page background; on phones the
   same content full width. The language and theme switches sit at the top
   right. They are built from the kit's auth parts (`AuthLayout`,
   `PasswordInput`, `CodeInput`, `ResendCode`, `StepBar`, `TermsCheckbox`,
   `FormAlert`).
8. Google sign-in, when an app offers it, uses the kit's `GoogleSignIn`
   part: Google's own button under the main sign-in button, after an "or"
   divider. A Google account the app does not know yet finishes on the
   "Complete your account" page (`GoogleNewcomer`). The app's server
   verifies the ID token. Without a client ID there is no Google button.

**Guidelines**

- Keep the menu tree short: group pages under a parent rather than adding a
  third level.
- Put a page's main action in its page header (desktop) or the top bar
  (phone), not at the bottom of a long page.

### Actions

**Rules**

1. One **main action** per view, solid in the brand colour; other actions
   are outline; quiet ones (cancel, small links) are ghost.
2. Actions come in two kinds. **Fast operational actions** (the frequent,
   quick step for this thing in its current state: send, receive, print
   the receipt, continue) are buttons. **Other actions** go in a "..."
   menu.
3. On a **row**, at most one fast button (two only when both are truly
   frequent): small, outline, icon and label, always visible, and shown
   only when it applies to that row's state. The "..." sits at the end
   of the row. Clicking the row itself opens the detail page.
4. In a **page header** the main action and the fast actions are
   visible; everything else goes in "...".
5. **Destructive actions** (delete, cancel, archive) are never the main
   action and never a fast button: they sit last in "...", under a
   divider, in red, and always ask first.
6. While an action runs, its button shows only a spinner (see Loading);
   actions the user's role cannot use are hidden.

### Detail pages

A detail page shows one thing: a product, an order, a supplier, a run.
These rules cover viewing; editing gets its own rules later. They are built
by `DetailPage` (header, tabs, panels), `WarningBar`, `SummaryTiles` and
`FactList`.

**Rules**

1. **Header across the top**: back link to the list, a picture or icon,
   the name with its status badge, one identifying line (code, type,
   manufacturer), and the actions on the right: one solid main action, others
   outline, the rest (archive, delete) in a "..." menu.
2. **Grouped vertical tabs** to the left of the content hold everything
   about the thing, on every detail page, even when there are only a few
   tabs. The first tab is the summary. A **document** (a sale, a purchase
   order) is the exception: it is one page without tabs, its lines on the
   left and totals, payment and info on the right; a document that moves
   through steps shows a status track under the header, and its main
   action follows the current step.
3. Vertical tabs use the **rail** style: a thin line runs down the tab
   list; the selected tab lights up its piece of the line in the brand
   colour and its label turns brand and bold, with no fill (the app
   sidebar keeps the filled "you are here"). Each tab has a flat Lucide
   icon; groups have small uppercase headings; a count sits on the right
   and turns amber when something inside needs action.
4. **When scrolling**, the header shrinks to one line that stays at the
   top (picture, name, status badge, the actions), and the tab column
   stays in place.
5. **The summary tab** shows 2 to 4 tiles, each answering one question
   people open the page for (a big number and one line of context), then
   the warnings, then a short list of plain facts.
6. **Warnings** (something needs action: expiring, overdue, failed) show
   in a bar under the header on every tab: red when urgent, amber when
   soon; several warnings share one bar, the most urgent first, with
   "+N more" for the rest; each warning links to the tab that holds it.
   The bar is not part of the one-line header shown while scrolling.
7. **Related lists** (batches, orders, history) are tabs of their own and
   follow the DataTable rules.
8. **Roles**: what the user's role cannot use is hidden, not shown
   disabled: no buttons it cannot press, no tabs it cannot open.
9. **On phones** the tabs become one row of scrolling chips under the name,
   in the same order as the desktop groups (the group headings are
   dropped). The selected chip is filled in the brand's soft colour and
   scrolls into view; counts stay on the chips, amber when something needs
   action; the chip row stays under the top bar while the page scrolls.
   The warning bar sits under the name; the main action and the "..."
   menu sit in the top bar.
10. **Vertical tabs are only for one thing's own information.** A set of
    separate pages of the same kind (for example the financial statements:
    balance sheet, profit and loss, cash flow, changes in equity) is a
    **submenu in the app sidebar**, and each page uses the full width.

### Financial statements

Financial statements (balance sheet, profit and loss, cash flow, changes
in equity) are official reports a business keeps and submits. They are
built by `Statement`, `StatementHeader` and `Statement.Print`, and live
under their own "Reports" item in the app sidebar, apart from analytics
dashboards.

**Rules**

1. **Statement format**: company name, statement title and period centred
   on top with "in Rupiah"; accounts indented under their group; a
   subtotal has a line above it; the final total has a double underline;
   negative amounts in brackets; tabular figures, right aligned.
2. **Compare**: the previous period sits in the next column, and on the
   profit and loss a change column (green up, red down). Groups fold open
   and closed; an amount opens the transactions behind it.
3. **Balance sheet** is stacked: assets first, then liabilities and
   equity, each with its total; a line under it confirms that assets equal
   liabilities plus equity (red when they do not).
4. **Header**: page title, period picker, the compare switch, Download
   PDF, and "..." for Excel. The period can be a **day, week, month or
   year** (Harian / Mingguan / Bulanan / Tahunan): the picker offers the
   four, the period line follows it ("Untuk hari 13 Desember 2026",
   "Untuk bulan Desember 2026", "Untuk tahun yang berakhir 31 Desember
   2026"), and the compare column is the previous period of the same
   kind. The balance sheet is "as of" the period's last day.
5. **Closing a period** locks it: the statements show a "Final" badge with
   a lock icon and the transactions in it can no longer be edited.
   Reopening is for the owner only and asks first.
6. **Export**: a PDF ready to sign and submit (letterhead with company
   name, address and tax number; the statement as on screen; a signature
   block; page numbers; "Draft" or "Final" in the footer) and an Excel
   file with the same statement as real numbers and formulas.
7. **On phones** the statement is one column with no sideways scroll: the
   account on the left, the current amount on the right; with compare on,
   a small muted line under the amount shows the previous period and the
   change. The header is the title with the "Final" badge, one period
   button (it opens a sheet with the period kind and date) and the compare
   switch; Download PDF and "..." sit in the top bar.

## 6. Data and actions

**Rules**

1. Lists of records use `DataTable`: sort on every column (click again to
   reverse), pages of about 40 rows, a search box, and, where records can be
   removed, row selection with select-all on the page plus **Delete selected
   (N)** and **Delete all**. On phones the table becomes a list of cards.
   The table is **open**: no card around it, small uppercase column
   headings, rows divided by thin lines on the page background; a
   record's picture and name lead the row, with its code under the name.
   Above it, a **toolbar**: search and **Filter** on the left, a "..."
   menu on the right (columns, export). The page's main action stays in
   the page header, not the toolbar. **Filter** opens a small panel
   (Reset / Apply); active filters show as removable chips under the
   toolbar with "Clear all", and the Filter button shows their count.
   Row actions follow the Actions rules.
2. Every destructive action asks first with `ConfirmDialog` / `confirm()`,
   naming what will be lost and how many items; the cancel button is the
   default.
3. Feedback after an action is a toast (`notify`); events the user should
   see later go to the notification bell.
4. A list that can be empty shows an `EmptyState` that says what is missing
   and offers the action that fills it.

**Guidelines**

- Keep toasts short: what happened, and an action ("Undo", "Open") when one
  exists.
- A list with a few natural kinds (accounts: cash, bank, digital wallet) puts
  its rows under a heading per kind (`DataTable`'s `groups`) rather than a
  filter; sorting and search work inside each group.
- A tree of things (categories and their sub-categories) uses `DataTable`'s
  `tree`: children sit under their parent, one step further in, and a
  parent folds open and closed by a chevron before its name; sorting works
  among siblings and a search shows each match with the rows above it.
- Amounts of money are typed in `MoneyInput` ("Rp", digits grouped as you
  type) and shown with `formatMoney`, in the user's language, with tabular
  figures and right aligned in tables; money in is green with "+", money out
  red with a minus sign.

### Loading

These rules hold on phones and desktop alike.

**Rules**

1. **Data loads show a skeleton**: grey shapes in the layout of the content
   that is coming (table rows, cards, stats). The app shell, the page title
   and the page's own controls (search, filters) show at once; only the
   content area loads. Kit parts ship their own skeletons (`loading` prop).
2. **A refresh the user starts shows the skeleton again** (opening a page,
   refresh, a new filter or search, another page of a table). Silent
   background updates (polling, live status of running jobs) replace the
   data in place without any loader.
3. **A submitting button is disabled and shows only a spinner**, keeping its
   width; the form's fields and its Cancel button are locked until the
   request ends, so nothing is sent twice. Screen readers get `aria-busy`
   and the action's name ("Saving"). The same applies to confirm dialogs.
4. **A long job runs in a blocking window** until it ends: spinner, title
   ("Uploading video..."), a "do not close this page" note, a progress bar
   with the amount or step and the time left, and Cancel when the job can
   be stopped.
5. **Timing**: a loader appears only when loading takes more than 0.3 s;
   once shown it stays at least 0.4 s; after 10 s it adds a "still
   loading, slow connection?" line; after 30 s loading stops and counts as
   failed.
6. **A failed load or request is reported with an error toast** that has a
   "Try again" action and a short code with the time. Error toasts of a
   failed load stay until the user retries or closes them; the content area
   stays empty. A failed long job closes its window and shows the toast; a
   failed submit unlocks the form and shows the toast. Validation answers
   (a required field, a wrong password) still show on the form, next to the
   field.
7. Toasts sit at the bottom right on desktop and above the bottom bar on
   phones.

### Creating things

A small form in a dialog is built by `FormDialog`; a big form page by `FormPage`.

**Rules**

1. A **small form** (about 8 fields or fewer, one column) opens in a
   **dialog in the middle** of the page, over the list it came from. The
   title says what is made ("Add manufacturer"); required fields are
   marked; optional ones say so, and a code left empty is made
   automatically.
2. The dialog ends with **Cancel** (quiet, left) and **Save** (solid,
   right). After saving, the new thing's page opens.
3. A **big form** (many fields or sections, like a product) gets its own
   page with a back link.
4. **On phones** every form is full screen, with Cancel on the left and
   Save on the right of the top bar.
5. A **big form page** is built by `FormPage`: one long page of section
   cards; the **sections are listed on the left** (`FormPage.Nav`), the one
   in view lit up, optional ones marked "(optional)", a section with errors
   in red with its count ("· 1 error"); a **save bar stuck to the bottom**
   (`FormPage.SaveBar`) with the unsaved-changes note on the left and
   **Cancel** (quiet), **Save and add another** (outline, where adding many
   in a row is common) and **Save** (solid) on the right. A save with errors
   goes to the first section with errors. Editing uses the same page, filled
   in. On phones Cancel and Save sit in the top bar, the sections become a
   row of chips under it, and Save and add another is a full-width button at
   the end of the form.

### Dates and times

**Rules**

1. Dates and times are picked with the kit's pickers: `DatePicker`,
   `TimePicker`, `DateTimePicker` and `DateRangePicker`.
2. On desktop a picker opens as a popup under its field; on phones as a
   bottom sheet with large days, a title and a **Choose** button.
3. Time is chosen in two columns, **hours** and **minutes**, in 24-hour
   format in every language. Minutes step by 5 by default; an app may set
   1, 15 or 30.
4. A date with a time is one field and one picker: on phones the calendar
   with a time row under it; on desktop the calendar with the hour and
   minute columns beside it.
5. A date range shows quick choices (today, yesterday, last 7 days, last
   30 days, this month, last month, this year, custom; an app may change
   them) and a calendar: two months side by side on desktop, one month
   with the choices as chips on phones. The start and end days are solid,
   the days between tinted; a summary line shows the range and its number
   of days; **Apply** confirms.
6. Every picker field also accepts typing, day first: `30/6/26`,
   `18-12-26`, `18.12.2026` or `181226`; no year means this year, a
   two-digit year means 20xx; with a time `18/12 2010`; a range
   `1/12-13/12`; a time `2010` or `20.10`. A line under the field shows
   the result while typing; a date that does not exist (31 June) or a
   blocked day is an error on the field that says why.
7. Display: `Fri, 18 Dec 2026` (`Jum, 18 Des 2026`), with a time
   `Fri, 18 Dec 2026 · 20:00`, a range `14 Nov – 13 Dec 2026` (the year
   once when both ends share it).
8. Calendars start the week on Monday in every language. Sundays are red;
   an app may pass holidays to show red as well (the kit ships no holiday
   list). Today has an outline.
9. An app may block days (for example past days when scheduling); blocked
   days are faded and cannot be chosen.
10. Times show in the user's own time zone; the value an app receives is a
    standard date value it can send to its server unchanged.

## 7. Text and language

**Rules**

1. Every visible text exists in **English and Indonesian**, through the
   kit's i18n (`useT`, `defineMessages`); the type check fails when one
   language misses a key.
2. The language switch and the stored choice are the kit's
   (`LanguageSwitch`, the Account page); apps do not keep their own.

**Guidelines**

- Write short, plain labels: verbs on buttons ("Run", "Delete selected"),
  nouns on menu items.
- Name things the same way across apps (a "run" is a run everywhere).

## 8. Accessibility

**Rules**

1. Text and controls meet WCAG AA contrast in light and dark mode.
2. Every control has an accessible name; icon-only buttons carry a label
   that contains any text they show.
3. Everything works with the keyboard, with a visible focus ring.
4. Touch targets on phones are at least 44 x 44 px.

## 9. Code structure

These apply to the kit and to every app built on it.

**Rules**

1. One component per file. A component with parts keeps its folder and puts
   each part in its own file (for example `DataTable/parts/Search.tsx`,
   `DataTable/parts/Pagination.tsx`); the folder's `index.ts` assembles them.
2. File size: a source file above **250 lines** is a warning to split it;
   above **400 lines** the build fails. Tests, stories and data files (such
   as the i18n dictionaries) do not count. An exception needs an entry in the
   check's allow-list with a reason and an end date.
3. A piece of UI used in two or more places becomes its own component, in the
   lowest layer where it fits (a generic avatar or back button belongs in
   `components/`, not inside a layout).
4. Logic lives in plain `.ts` modules or hooks next to the component, looks
   live in recipes, texts in the dictionaries; the `.tsx` file only arranges
   parts.
5. Pages (in the docs' examples and in apps) are assembled from kit parts and
   the app's own small components; no page carries large blocks of
   hand-written markup or styling.

**Guidelines**

- Split by meaning, not by line count: a part that has a name in the UI
  ("search box", "bulk bar", "account menu") deserves its own file.
- Before writing a new component, look for an existing part that does the
  job, and extend it instead of copying it.

## 10. How these rules are kept

- The kit's own components follow every rule; its checklist (enforced in
  CI) covers folder files, recipes, exports, stories in light and dark with
  an accessibility check, a docs page with a live example and texts in both
  languages.
- When an app needs something these rules do not cover, add it to the kit
  (with its rule here) instead of solving it inside one app.
- Changes to these rules go through a pull request with a changeset, like
  any other change to the kit.
