import { DetailPageCard } from './parts/Card';
import { DetailPageDocument } from './parts/Document';
import { DetailPageHeader } from './parts/Header';
import { DetailPagePanel } from './parts/Panel';
import { DetailPageRoot } from './parts/Root';
import { DetailPageTabs } from './parts/Tabs';
import { DetailPageWarnings } from './parts/Warnings';

// DetailPage is the page of one thing (a product, an order, a supplier, a
// run), built from parts (guidelines section 5, "Detail pages"):
//
//   <AppShell.Page width="detail" back="/products">
//     <DetailPage.Root tabs={tabs} value={tab} onValueChange={({ value }) => setTab(value)}>
//       <DetailPage.Header
//         back={{ label: 'All products', href: '/products' }}
//         media={<PackageIcon />} title="Paracetamol 500 mg" status={<StatusBadge … />}
//         subtitle="PCT-500 · Tablet" actions={{ main: edit, others: [printBarcode], more: [archive] }} />
//       <DetailPage.Warnings items={warnings} />          on every tab
//       <DetailPage.Tabs>                                 rail (md and up) / chips (phones)
//         <DetailPage.Panel value="summary">…</DetailPage.Panel>
//         <DetailPage.Panel value="batches" actions={<Button>Add batch</Button>}>…</DetailPage.Panel>
//       </DetailPage.Tabs>
//     </DetailPage.Root>
//   </AppShell.Page>
//
// From `md` on: the header across the top, the grouped tabs in the rail on
// the left of the content; once the header scrolls away, a one-line header
// sticks at the top and the rail stays in place. On phones: the name, the
// warning bar, then the tabs as one row of chips that sticks under the top
// bar; inside AppShell the main action and one fast action sit in the
// bottom action bar, the rest in the top bar's "..." menu.
// Tabs and actions the user's role cannot use are left out of `tabs` and
// `actions`: they do not render (never disabled). Each part is its own file
// in parts/; the logic lives in tabs.ts and scroll.ts. Its looks are the
// `sanDetailPage` slot recipe.
//
// A document (a sale, a purchase order) is one page without tabs: Root with
// `tabs={[]}`, the Header, then DetailPage.Document with its lines on the
// left and the totals and info on the right, each in a DetailPage.Card.

export { detailPageTexts } from './texts';

export const DetailPage = {
  Root: DetailPageRoot,
  Header: DetailPageHeader,
  Warnings: DetailPageWarnings,
  Tabs: DetailPageTabs,
  Panel: DetailPagePanel,
  Document: DetailPageDocument,
  Card: DetailPageCard,
};
