import { chakra, SimpleGrid } from '@chakra-ui/react';
import { AppShell, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { exampleParam } from '../../shared/links';
import { ShopFrame } from '../../shared/ShopFrame';
import { type ImportKind, importKinds, isImportKind } from './kinds';
import type { ImpKey } from './messages';
import { KindCard } from './parts/KindCard';
import { KindDialog } from './parts/KindDialog';
import { RecordList } from './parts/RecordList';
import { useImports } from './useImports';

// The menu item each import belongs to: an app opens the import from
// "Import" on that list page; here the menu switches the records below.
const menuOf: Record<ImportKind, string> = {
  products: 'products',
  stock: 'stock',
  customers: 'customers',
  suppliers: 'suppliers',
};

// The shop's imports on one page (an app puts each one on its list page):
// medicines, opening stock, customers and suppliers. Each card opens the same
// ImportDialog with its own columns, template, sample file and checks:
//   1. Choose file (CSV; Excel is shown as accepted, reading it is the app's job),
//   2. Check: nothing is saved yet; rows matched by their key become updates,
//      wrong rows say why,
//   3. Result, then the records below show the new and changed ones.
// A link with ?kind=products (importHref) opens that import at once.
export default function ImportPage() {
  const { t } = useT<ImpKey>();
  const store = useImports(t);
  const start = exampleParam('kind');
  const [kind, setKind] = useState<ImportKind>(isImportKind(start) ? start : 'products');
  const [open, setOpen] = useState(isImportKind(start));
  const last = store.last[kind];

  const openImport = (k: ImportKind) => {
    setKind(k);
    setOpen(true);
  };

  return (
    <ShopFrame
      page={menuOf[kind]}
      pages={importKinds.map((k) => menuOf[k])}
      onNavigate={(p) => setKind(importKinds.find((k) => menuOf[k] === p) ?? 'products')}
    >
      {/* The page sits under the list it imports into: the phone's top bar names the page, not that menu item. */}
      <AppShell.Page title={t('imp.title')}>
        <PageHeader.Root>
          <PageHeader.Title>{t('imp.title')}</PageHeader.Title>
          <PageHeader.Description>{t('imp.description')}</PageHeader.Description>
        </PageHeader.Root>
        <SimpleGrid columns={{ base: 2, xl: 4 }} gap="3" mb="6">
          {importKinds.map((k) => (
            <KindCard
              key={k}
              kind={k}
              count={store.records[k].length}
              current={k === kind}
              onShow={() => setKind(k)}
              onImport={() => openImport(k)}
            />
          ))}
        </SimpleGrid>
        <chakra.h2 fontSize="md" fontWeight="semibold" mb="1" data-testid="records-title">
          {t(`imp.kind.${kind}` as ImpKey)} · {store.records[kind].length}
        </chakra.h2>
        {last && (
          <chakra.p color="ink.muted" fontSize="sm" mb="3" data-testid="last-import">
            {t('imp.lastImport', { created: last.created, updated: last.updated })}
          </chakra.p>
        )}
        <RecordList kind={kind} records={store.records[kind]} />
      </AppShell.Page>
      <KindDialog kind={kind} open={open} onOpenChange={setOpen} store={store} onView={() => setOpen(false)} />
    </ShopFrame>
  );
}
