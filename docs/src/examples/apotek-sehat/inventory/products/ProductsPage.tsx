import { confirm, notify, useT } from '@wargasipil/san-ui-kit';
import { useEffect, useMemo, useState } from 'react';
import { ShopFrame, shopName } from '../../shared/ShopFrame';
import { productHref } from '../../shared/links';
import type { Product } from './data';
import { noFilter, type ProdFilter } from './filter';
import type { ProdKey } from './messages';
import { FormView } from './parts/FormView';
import { ListView } from './parts/ListView';
import type { RowActions } from './parts/RowMenu';
import { useProducts } from './useProducts';

// The page on show: the list, the add page, or the edit page of one medicine.
type View = { kind: 'list' } | { kind: 'add' } | { kind: 'edit'; sku: string };

// The medicines of a pharmacy (the sidebar's Products, titled "Medicines"),
// in one example:
//   - the list (guidelines section 6, rule 1): the count, Import (outline)
//     and Add medicine (solid), a search by name, SKU or barcode, a Filter
//     (category, stock, expiry) with its chips, the open table with the
//     stock and expiry badges, and the row's "..." (Open, Edit, Archive);
//   - the add / edit page (section 6, "Creating things", rule 5): FormPage
//     with five sections, the section list showing each one's errors, and
//     the save bar (Cancel, Save and add another, Save).
// A row opens the medicine's page (the Product detail example). After Save
// the list shows the saved medicine (the search is set to its name). An app
// has a route per view (/products, /products/new, /products/PCT-500/edit);
// here a state switches between them.
export default function ProductsPage() {
  const { t } = useT<ProdKey>();
  const store = useProducts();
  const [view, setView] = useState<View>({ kind: 'list' });
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ProdFilter>(noFilter);
  const rows = useMemo(() => store.list.filter((p) => p.status === 'active'), [store.list]);
  const editing = view.kind === 'edit' ? rows.find((p) => p.sku === view.sku) : undefined;

  // Another view starts at the top of the page, as a new route would.
  useEffect(() => {
    if (typeof scrollTo === 'function') scrollTo({ top: 0 });
  }, [view]);

  const actions: RowActions = {
    open: (p) => {
      // An app's router opens /products/<sku>; the docs open the other example.
      location.href = productHref(p.sku);
    },
    edit: (p) => setView({ kind: 'edit', sku: p.sku }),
    archive: async (p) => {
      const ok = await confirm({
        title: t('prod.archive.title', { name: p.name }),
        description: t('prod.archive.text'),
        confirmLabel: t('prod.archive.confirm'),
        destructive: true,
        onConfirm: () => store.archive(p.sku),
      });
      if (ok) notify(t('prod.archived', { name: p.name }), 'success');
    },
  };

  // done shows the list again with the saved medicine found by its name.
  const done = (saved: Product) => {
    setFilter(noFilter);
    setQuery(saved.name);
    setView({ kind: 'list' });
  };

  return (
    <ShopFrame page="products" pages={['products']} onNavigate={() => setView({ kind: 'list' })}>
      {view.kind === 'list' || (view.kind === 'edit' && !editing) ? (
        <ListView
          shop={shopName}
          rows={rows}
          actions={actions}
          query={query}
          onQueryChange={setQuery}
          filter={filter}
          onFilterChange={setFilter}
          onAdd={() => setView({ kind: 'add' })}
          onImport={() => notify(t('prod.importSoon'), 'info')}
        />
      ) : (
        <FormView
          key={view.kind === 'edit' ? view.sku : 'new'}
          store={store}
          editing={editing}
          onDone={done}
          onCancel={() => setView({ kind: 'list' })}
        />
      )}
    </ShopFrame>
  );
}
