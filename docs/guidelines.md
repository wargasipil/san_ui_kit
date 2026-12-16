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
   - A **bottom bar with exactly three items** on top-level pages, centred
     on one line: left = the current page (its icon and name; Home on the
     home page), middle = the menu button (solid brand with a white icon and
     no label; hover and press only darken it), right = the account (the
     person icon and "Account"). The two side items have one fixed width;
     a long name ends with an ellipsis inside it.
   - The menu button opens a **bottom drawer** with the whole menu tree and a
     search box. Search matches page names in the current language and shows
     each match with its parent.
   - The account opens the **Account page** (`AccountPage`): profile, theme
     (light / dark / system), language (ID / EN), a switch per notification
     type, the app's account rows and sign out (after a confirm).
   - The **top bar** shows the **page title**: on a top-level page the
     **notification bell** on the left, then the title, then on the right
     search, a top-bar action and a "..." menu, all in brand indigo; on a
     child page a back arrow, then the title (no bell). The title is the
     menu item's name unless the page names itself (`AppShell.Page`
     `title`). The page's own title heading does not show on phones, so the
     content starts with what comes under it. The app icon and name show on
     desktop only.
   - A list page's **add action** is a **round solid + button** at the
     bottom right, floating above the bottom bar (`AppShell.PageActions`
     places it there by itself); there is no + in the top bar then. It
     hides while rows are selected, and the list keeps room under its last
     card. A main action that does not add (open the cashier, run now,
     download) stays an icon in the top bar.
   - **Child pages** (those with a back arrow: a document, a detail page,
     a step of a flow) hide the bottom bar. Their main actions sit in a
     **bottom action bar**: at most two buttons of equal width, the main
     action solid on the right and one fast action outline on the left (one
     button takes the whole width); every other action goes in the top
     bar's "...". A child page without actions has neither bar.
   - The bell's unread count is a red number badge (hidden at 0, "99+"
     above 99); on phones the bell opens the **Notifications page**, on
     desktop a panel with the newest few.
   - The bottom bar hides on child pages, on form pages that show their
     own save bar and while the on-screen keyboard is open; every bar at
     the bottom respects the device's safe area.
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
- Put a page's main action in its page header on desktop. On phones it
  goes where rule 4 says: the round + on a list, the top bar for a
  top-level action that does not add, the bottom action bar on a child
  page; never at the end of a long page.

### Actions

**Rules**

1. One **main action** per view, solid in the brand colour; other actions
   are outline; quiet ones (cancel, small links) are ghost. The phone's
   menu button in the bottom bar is the one solid button allowed next to
   it, since the two never share a bar.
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
   tabs. The first tab is the summary. **The selected tab's content sits in
   a white card** next to the tabs (the surface colour, a thin border,
   rounded like the other cards) **with a title row**: the tab's name, a
   small muted count, and on the right a search box or a button. Tables
   inside the card stay open (no second border) and the card holds no
   other card; on phones the card sits under the chips with a slim
   padding. A **document** (a sale, a purchase order) is the exception: it is one page without tabs, its lines on the
   left and totals, payment and info on the right; a document that moves
   through steps shows a status track under the header, and its main
   action follows the current step. A document is built by
   `DetailPage.Document`, each of its parts a white `DetailPage.Card`
   with its title row.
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
   The warning bar sits under the name. The page is a child page: its main
   action (solid, right) and one fast action (outline, left) sit in the
   bottom action bar, the rest in the top bar's "..." (section 5, rule 4).
   The header card with the name, status and identifying line stays in the
   content; the top bar shows the menu item's name.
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

### Work modes

A work mode is a screen for fast, repeated work at a counter, such as the
cashier of a shop. The Cashier example builds one.

**Rules**

1. A work mode may leave the app shell: it is **full screen** with its own
   **slim bar** (the app icon, the mode's name, where and who works, the
   day's tally, and Leave) and no sidebar. Leaving asks first while there
   is unfinished work.
2. It is made for the **keyboard and the scanner**: the search box takes
   the focus, the arrow keys and Enter pick from its list, and a scanned
   code goes straight in. The frequent steps have **function keys**, shown
   at the bottom of the screen (the cashier: F2 search, F4 customer, F5
   prescription, F8 finish, Esc back); they do nothing while a window is
   open over the screen.
3. The working panel ends with the one solid main action (Finish). When
   something is missing it says what ("Attach the prescription first")
   instead of being greyed out without a reason.
4. After the main action a **result window** shows the outcome (the
   change, big and green), the follow-up actions (print, send) and a solid
   button for the next round, which Enter presses.
5. On phones the search is full width with a + on each result, and the
   work in progress (the cart) is a solid bar at the bottom that opens it
   with the main action as a sheet.

### Dashboards and analytics

The Shop dashboard and Analytics examples build them.

**Rules**

1. A **dashboard is per role**. The owner sees the shop's health: at most
   four tiles, each with its change against the period before, a chart,
   and a **Needs action** list ordered red (urgent), amber (soon), indigo
   (information), each line a link to the page where it is handled. A
   cashier sees only her own shift. A role's own performance is the same
   dashboard with a longer period, not a separate page.
2. On phones the tiles sit 2 x 2 and the Needs action list comes **before**
   the charts.
3. Charts are `BarChart` (plain SVG): the period's bars, the period before
   as a dashed line, a second figure (profit) as a solid line. Every chart
   carries its numbers for screen readers.
4. An **analytics view** has one toolbar: the period (quick ranges and a
   custom range) first, the grouping (day / week / month) next, then
   Chart / Table, and a "..." with Columns and Export CSV at the end. Its
   tiles compare with the period of the same length before. Its tables sit
   in the list's white card, sort on every column, and a row opens that
   record's page. Formal reports stay in Reports.
5. On phones an analytics page shows its views as chips, the period and the
   sort as two buttons that open bottom sheets, and its tables as cards.

### Settings pages

The Shop settings example builds one with `SettingsPage`.

**Rules**

1. A settings page has a **grouped section menu**; the open section is in
   the URL. On phones it is the list of sections, each row showing its
   current value, and a section opens full screen under a back arrow.
2. A section is a stack of white cards. A row puts the setting's name and a
   muted help line on the left and the control on the right; on phones the
   label sits above the control, but a switch stays on the right.
3. Settings are **saved per page**, not per field: after the first change a
   dark bar shows "n unsaved changes" with Discard and the solid Save. It
   sticks to the bottom on desktop and replaces the bottom bar on phones.
   Save checks the changed values and shows problems under their fields.
   Leaving the section, the page or the tab with unsaved changes asks
   first.
4. Actions that replace or delete a lot (restoring a backup) sit last in
   their section in a **danger card** (red border, red title) and are
   confirmed by **typing the thing's name** (`ConfirmDialog`'s
   `confirmText`): the red button works only once it matches.
5. Lists and actions with their own dialog (add a branch, back up now)
   apply at once and are not part of the page's Save. Device-only
   preferences (language, appearance on the profile page) save on change
   with a toast and have no save bar.
6. The user's own profile opens from the account menu: one column of white
   cards (account, preferences, security), no section menu. Fields only an
   owner may change are read-only with a lock note saying who changes
   them; on phones a red Sign out ends the page.

## 6. Data and actions

**Rules**

1. Lists of records use `DataTable`: sort on every column (click again to
   reverse), pages of about 40 rows, a search box, and, where records can be
   removed, row selection with select-all on the page plus **Delete selected
   (N)** and **Delete all**. On phones the table becomes a list of cards.
   On a **list page** the page stays grey: the page title and its main
   action sit on the grey, and the toolbar, the filter chips, the table
   and the pagination sit together in **one white card** (the surface
   colour, a thin border, rounded like the other cards, about 14 px
   padding); `DataTable` draws this card itself. The table inside is
   **open**: no second border, small uppercase column headings, rows
   divided by thin lines that run to the card's sides, the first column in
   line with the toolbar; a record's picture and name lead the row, with
   its code under the name. Inside a box that is already white (a detail
   page's tab card, a dialog) the table draws no card of its own. On
   phones the rows are cards of their own, so the toolbar and the cards
   sit on the grey page with no card around them. Above the table, a
   **toolbar**: search and **Filter** on the left, a "..."
   menu on the right (columns, export). The page's main action stays in
   the page header, not the toolbar. **Filter** opens a small panel
   (Reset / Apply); active filters show as removable chips under the
   toolbar with "Clear all", and the Filter button shows their count.
   Row actions follow the Actions rules.
   **On phones** the toolbar is the search box and **one filter button**
   (a sliders icon, `DataTable.FilterSheet`) next to it, with a badge for
   the number of active filters (the period counts when it is not the
   default). It opens a bottom sheet with the period, the filters, the
   sort and the "..." items (export), then Reset and Done; filters apply
   as they are tapped. The desktop period, Filter, "..." and the removable
   chips do not show on phones.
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
- A list whose records move through a few states (orders: done, unpaid,
  draft, refunded) shows **quick status chips** with their counts under the
  toolbar (`QuickFilter`), in the list's white card. The state that needs
  work comes first, and the list may open on it (prescriptions open on
  Active); the Filter panel keeps its own removable chips. On phones the
  chips become **one status button** (the current status and its count,
  a chevron) that opens a bottom sheet listing every status with its count
  and a check on the current one.
- **A list's phone card** reads in two lines: the title and the row's main
  number (a total, a price: the column's `card: 'value'`) on the first, the
  code or date and the status badge on the second. When the row's fast
  button is the card's main action (Receive, Pay, Fill at cashier), it
  runs across the card under them (`card: 'action'`); a smaller extra
  action (a receipt) stays a small button at the card's end.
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
   right). After saving, the new thing's page opens. A dialog may offer one
   more way to save ("Save as request"): an outline button between Cancel
   and Save on desktop, the left button of the bottom bar on phones;
   Enter in a field still means Save.
3. A **big form** (many fields or sections, like a product) gets its own
   page with a back link.
4. **On phones** every form is full screen: a back arrow (Cancel) and the
   title in the top bar, and a bar stuck to the bottom with an optional
   summary line (a total or a count: "Total 2 obat  Rp 4.080.000") above
   at most two buttons of equal width, the other way to save (outline)
   on the left and Save (solid) on the right; Save alone takes the whole
   width. Keep both labels short enough to fit half the width.
5. A **big form page** is built by `FormPage`: one long page of section
   cards; the **sections are listed on the left** (`FormPage.Nav`), the one
   in view lit up, optional ones marked "(optional)", a section with errors
   in red with its count ("· 1 error"); a **save bar stuck to the bottom**
   (`FormPage.SaveBar`) with the unsaved-changes note on the left and
   **Cancel** (quiet), **Save and add another** (outline, where adding many
   in a row is common) and **Save** (solid) on the right. A save with errors
   goes to the first section with errors. Editing uses the same page, filled
   in. On phones the form follows rule 4 and the sections become a row of
   chips under the top bar. The save bar may offer one more way to save
   (its `secondaryAction`: "Save draft", or a plain "Save" when the main
   button saves and goes on, as "Save & fill at cashier"): an outline
   button before the solid one, on phones the left button of the bottom
   bar. Save and add another takes that place when there is no other way
   to save, else it is a full-width button at the end of the form. A form
   with a total shows it in the save bar's `summary`, on desktop left of
   the unsaved-changes note. A short
   form of two or three sections may leave the section list out; its
   sections then take the whole width.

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

### Importing

**Rules**

1. Every import in an app (products, opening stock, customers, suppliers)
   uses the one `ImportDialog`: **Choose file -> Check -> Result**. It is
   large on desktop and full screen on phones, with "Step n of 3".
2. The app reads and checks the file; the kit reads no CSV or Excel.
   Choose file says which types are accepted, lists the required and
   optional columns, and offers a template.
3. **Nothing is saved before Import.** Check lists every row as New,
   Update or Error under chips (All / New / Update / Error; on phones
   Error comes first, and the chips stay chips: four fit, and a status
   sheet would open over the full-screen dialog). A row that matches an
   existing record by a stable key (the SKU) is an Update, so importing
   the same file again changes records instead of doubling them. An
   error row is red with a short reason; error rows can be downloaded to fix and are skipped, never
   half saved. The solid button says what happens ("Import 48 products").
4. Result shows Created / Updated / Skipped, a report to download, and a
   link to the list.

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

### App page examples

The docs site's Examples are whole pages of example apps, kept so an app can
copy one as the start of its own page.

**Rules**

1. Each page lives in `docs/src/examples/<app>/<context>/<page>/`: `<app>` is
   the example app (`apotek-sehat`, `san-tower`), `<context>` the part of the
   app the page belongs to (usually the parent in that app's menu: `selling`,
   `inventory`, `runs`) and `<page>` the page itself. All three are
   kebab-case. A page name drops a word the app or the context already says
   (`reports/dashboard`, not `reports/shop-dashboard`; `runs/list`, not
   `runs/runs-list`) as long as it stays clear.
2. A page folder holds one page component, `<Name>Page.tsx` (its default
   export), its texts in `messages.ts` (English and Indonesian), its logic in
   `.ts` modules and its parts in `parts/`, following the rules above.
3. Code used by several pages of one app (its app frame, menu, links between
   its pages, shared data) lives in `examples/<app>/shared/`; code used by
   several apps lives in `examples/shared/`. A page never imports another
   page's folder.
4. The docs show a page at `#/examples/<app>/<context>/<page>`. The menu
   shows each app as a heading, its contexts as parents and the pages inside
   them, on desktop and in the phone's menu sheet alike.
5. A small example of one part is a single file in `docs/src/snippets/`, not
   a folder under `examples/`.

## 10. How these rules are kept

- The kit's own components follow every rule; its checklist (enforced in
  CI) covers folder files, recipes, exports, stories in light and dark with
  an accessibility check, a docs page with a live example and texts in both
  languages.
- When an app needs something these rules do not cover, add it to the kit
  (with its rule here) instead of solving it inside one app.
- Changes to these rules go through a pull request with a changeset, like
  any other change to the kit.
