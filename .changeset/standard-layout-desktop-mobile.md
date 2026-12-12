---
'@wargasipil/san-ui-kit': minor
---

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
