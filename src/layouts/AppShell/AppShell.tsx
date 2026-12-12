import { AppShellBottomBar } from './parts/BottomBar';
import { AppShellBrand } from './parts/Brand';
import { AppShellMain } from './parts/Main';
import { AppShellPage } from './parts/Page';
import { AppShellPageActions } from './parts/PageActions';
import { AppShellRoot } from './parts/Root';
import { AppShellSearch } from './parts/Search';
import { AppShellSidebar } from './parts/Sidebar';
import { AppShellTopBar } from './parts/TopBar';

// AppShell is the standard frame of an app, built from parts and driven by
// one menu tree:
//
//   <AppShell.Root menu={menu} value={page} onValueChange={...} account={user}>
//     <AppShell.TopBar
//       brand={<AppShell.Brand icon={<Logo />} href="/">My tool</AppShell.Brand>}
//       search={<AppShell.Search onSubmit={...} />}
//       notifications={<NotificationBell items={...} seeAllHref="#/notifications" />}
//     />
//     <AppShell.Sidebar>v1.2.0</AppShell.Sidebar>       desktop menu (md and up)
//     <AppShell.Main>
//       <AppShell.Page width="detail" back="/runs">
//         <PageHeader.Root>
//           <PageHeader.Title>…</PageHeader.Title>
//           <PageHeader.Actions>
//             <AppShell.PageActions main={{...}} more={[...]} />   top bar on phones
//           </PageHeader.Actions>
//         </PageHeader.Root>
//         …
//       </AppShell.Page>
//     </AppShell.Main>
//     <AppShell.BottomBar />                            phone menu (below md)
//   </AppShell.Root>
//
// Desktop (md and up): the sidebar on the left (collapses to icons, the
// choice is remembered; md to lg starts collapsed) and a thin top bar with
// the account menu (AccountMenu). Phones (below md): a bottom bar with the
// current page, the menu (a bottom drawer with search) and the account (the
// Account page). Each part is its own file in parts/; the state lives in
// useShellState.ts, the menu logic in menu.ts. Its looks are the
// `sanAppShell` slot recipe.

export { appShellTexts } from './texts';
export type { AppShellRootProps, AppShellTranslations } from './parts/Root';

export const AppShell = {
  Root: AppShellRoot,
  TopBar: AppShellTopBar,
  Brand: AppShellBrand,
  Search: AppShellSearch,
  Sidebar: AppShellSidebar,
  Main: AppShellMain,
  Page: AppShellPage,
  PageActions: AppShellPageActions,
  BottomBar: AppShellBottomBar,
};
