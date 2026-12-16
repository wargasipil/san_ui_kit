import { AppShell, DetailPage, notify, StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { PillIcon } from 'lucide-react';
import { type MouseEvent, useMemo, useState } from 'react';
import { ShopFrame } from '../../shared/ShopFrame';
import { headerActions } from './actions';
import { product } from './data';
import type { ProductKey } from './messages';
import { LabelPanel } from './parts/LabelPanel';
import { ListPanels } from './parts/ListPanels';
import { RoleSwitch } from './parts/RoleSwitch';
import { SummaryPanel } from './parts/SummaryPanel';
import { allowedFor, type Role } from './roles';
import { tabsFor, warningsOf } from './tabs';

// A detail page of one product (guidelines section 5, "Detail pages"): the
// header with the actions, the warning bar on every tab, the grouped tabs in
// the rail (chips on phones), each related list a DataTable of its own. What
// a role cannot use is left out, so it does not render. Editing is not part
// of this example: Edit and Archive only say so.
export default function ProductDetailPage() {
  const { t } = useT<ProductKey>();
  // The role comes from the signed-in user in an app; here the switch above the page sets it.
  const [role, setRole] = useState<Role>('owner');
  // The tab on show. An app keeps it in the URL (?tab=batches), see the DetailPage docs.
  const [tab, setTab] = useState('summary');
  const allowed = useMemo(() => allowedFor(role), [role]);
  const tabs = useMemo(() => tabsFor(t, allowed), [t, allowed]);
  const warnings = useMemo(() => warningsOf(t), [t]);

  // In an app the router goes back to the products list.
  const back = (e?: MouseEvent) => {
    e?.preventDefault();
    notify(t('product.notBuilt'), 'info', t('product.notBuiltHint', { page: t('product.backToProducts') }));
  };

  return (
    <ShopFrame page="products">
      <AppShell.Page width="detail" back={{ onClick: () => back() }}>
        <RoleSwitch role={role} onChange={setRole} />
        <DetailPage.Root tabs={tabs} value={tab} onValueChange={({ value }) => setTab(value)}>
          <DetailPage.Header
            back={{ label: t('product.backToProducts'), onClick: back }}
            media={<PillIcon />}
            title={product.name}
            status={<StatusBadge status="passed" size="sm" label={t('product.active')} />}
            subtitle={`${product.sku} · ${t('product.tablet')} · ${product.maker}`}
            actions={headerActions(t, allowed)}
          />
          <DetailPage.Warnings items={warnings} />
          <DetailPage.Tabs>
            <SummaryPanel />
            <ListPanels />
            <LabelPanel />
          </DetailPage.Tabs>
        </DetailPage.Root>
      </AppShell.Page>
    </ShopFrame>
  );
}
