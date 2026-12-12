import { AccountMenu } from './parts/Menu';
import { AccountPage } from './parts/Page';

// The account parts. The app gives the signed-in user (`account`: name,
// subtitle, optional photo) and its own rows; the theme and language come
// from SanProvider. Every icon is a Lucide outline icon in brand indigo (red
// for Sign out); the person never shows as initials.
//
//   <AccountMenu account={user} accountHref="#/account" notificationsHref="#/notifications" onSignOut={signOut} />
//
//   <AppShell.Page width="detail">                           the Account page
//     <AccountPage account={user} notificationTypes={types} onNotificationTypeChange={...}
//       links={[{ value: 'password', label: 'Change password', icon: <KeyRoundIcon />, href: '#/password' }]}
//       onSignOut={signOut} />
//   </AppShell.Page>
//
// - AccountMenu: desktop. The person icon in a soft circle opens a short menu
//   (profile, Account, Notifications, Theme and Language with their values,
//   Sign out in red).
// - AccountPage: phones (the bottom bar's right item) and desktop ("Account"
//   in the menu): profile card, Appearance (theme Light / Dark / System,
//   language ID / EN), Notifications (a switch per type), the app's Account
//   rows and Sign out, which asks first.
//
// Their looks are the `sanAccount` slot recipe.

export { AccountMenu, AccountPage };

export const Account = { Menu: AccountMenu, Page: AccountPage };
