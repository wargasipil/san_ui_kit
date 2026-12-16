import { confirm, notify, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { type Agreement, buyMedicineOf, buySuppliers, supplierOf } from '../../shared/buying/data';
import { exampleParam } from '../../shared/links';
import { ShopFrame } from '../../shared/ShopFrame';
import { type AgrFilter, type AgrQuick, noFilter } from './filter';
import { type AgrForm, editForm, newForm, renewForm } from './form';
import type { AgrPageKey } from './messages';
import { FormView } from './parts/FormView';
import { ListView } from './parts/ListView';
import type { AgrActions } from './parts/RowMenu';
import { useAgreements } from './useAgreements';
import { unitText } from './words';

// view: the list, or the form (new, renew: a new agreement; edit: changes `id`).
type View = { kind: 'list' } | { kind: 'form'; start: AgrForm; editing?: string; n: number };

// A link may open the list of one supplier (?supplier=PEM-001, from the
// Suppliers example's "Medicines & prices" tab) or the new form (?new=1).
const linkedSupplier = () => {
  const code = exampleParam('supplier');
  return code && buySuppliers.some((s) => s.code === code) ? code : null;
};

// The prices agreed with each supplier in one example (Price agreements):
//   - the list (guidelines section 6, rule 1): the quick status chips with
//     In force first (QuickFilter, Ending soon amber), the rows under a
//     heading per supplier (DataTable's groups) and the red "last bought"
//     line when the last purchase cost more than agreed;
//   - New agreement: a form on its own page (FormPage) like Create PO, which
//     blocks a medicine and unit twice, in the form or against an agreement
//     of the same supplier whose dates overlap;
//   - each row's "...": Edit, Renew (a copy for the next year), End now / Delete.
// The same agreements show in the Suppliers example's prices tab and as the
// price hint on Create PO lines (the Purchase orders example).
export default function AgreementsPage() {
  const { t } = useT<AgrPageKey>();
  const store = useAgreements();
  const [filter, setFilter] = useState<AgrFilter>(() => ({ ...noFilter, supplier: linkedSupplier() }));
  const [quick, setQuick] = useState<AgrQuick>('inForce');
  const [view, setView] = useState<View>(() =>
    exampleParam('new') ? { kind: 'form', start: newForm(linkedSupplier() ?? ''), n: 0 } : { kind: 'list' },
  );
  const open = (start: AgrForm, editing?: string) => setView({ kind: 'form', start, editing, n: Date.now() });

  const words = (a: Agreement) => ({
    id: a.id,
    name: buyMedicineOf(a.sku).name,
    unit: unitText(t, a.unit),
    supplier: supplierOf(a.supplier).name,
  });

  const actions = useMemo<AgrActions>(
    () => ({
      edit: (a) => open(editForm(a), a.id),
      renew: (a) => open(renewForm(a)),
      end: async (a) => {
        const ok = await confirm({
          title: t('agr.endTitle', { id: a.id }),
          description: t('agr.endText', words(a)),
          confirmLabel: t('agr.endNow'),
          destructive: true,
          onConfirm: () => store.end(a.id),
        });
        if (ok) notify(t('agr.ended', { id: a.id }), 'success');
      },
      remove: async (a) => {
        const ok = await confirm({
          title: t('agr.deleteTitle', { id: a.id }),
          description: t('agr.deleteText', words(a)),
          confirmLabel: t('agr.delete'),
          destructive: true,
          onConfirm: () => store.remove(a.id),
        });
        if (ok) notify(t('agr.deleted', { id: a.id }), 'success');
      },
    }),
    [t, store.end, store.remove],
  );

  return (
    <ShopFrame page="agreements" pages={['agreements']} onNavigate={() => setView({ kind: 'list' })}>
      {view.kind === 'form' ? (
        <FormView
          key={view.n}
          start={view.start}
          editing={view.editing}
          list={store.list}
          onCancel={() => setView({ kind: 'list' })}
          onSave={async (form) => {
            const ids = await store.save(form);
            notify(ids.length === 1 ? t('agr.savedOne', { id: ids[0] }) : t('agr.saved', { n: ids.length }), 'success');
            setView({ kind: 'list' });
          }}
        />
      ) : (
        <ListView
          list={store.list}
          actions={actions}
          quick={quick}
          onQuick={setQuick}
          filter={filter}
          onFilter={setFilter}
          onAdd={() => open(newForm(filter.supplier ?? ''))}
        />
      )}
    </ShopFrame>
  );
}
