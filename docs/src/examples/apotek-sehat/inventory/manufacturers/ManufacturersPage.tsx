import { confirm, notify, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { ShopFrame } from '../../shared/ShopFrame';
import { exampleParam } from '../../shared/links';
import type { Manufacturer } from './data';
import type { MfKey } from './messages';
import { DetailView } from './parts/DetailView';
import { ListView } from './parts/ListView';
import { ManufacturerDialog } from './parts/ManufacturerDialog';
import type { RowActions } from './parts/RowMenu';
import { useManufacturers } from './useManufacturers';

// The manufacturers of a pharmacy, three screens in one example:
//   - the list (guidelines section 6, rule 1): header with "Add
//     manufacturer", search, Filter (status, on "Active" at first), the "..."
//     menu (columns, export), the open table; a row opens the manufacturer;
//   - the add / edit dialog (section 6, "Creating things"): a small form in a
//     dialog, full screen on phones; after adding, the new manufacturer's
//     page opens;
//   - the detail page (section 5, "Detail pages"): Summary, then Products >
//     Medicines.
// An app has a route for the list and one for the detail page
// (/manufacturers/PAB-001); here a state switches between them. A link from
// another example (the Product detail's Manufacturers tab) opens one
// manufacturer's page first.
export default function ManufacturersPage() {
  const { t, n } = useT<MfKey>();
  const store = useManufacturers();
  // shown is the code of the manufacturer on show; null shows the list.
  const [shown, setShown] = useState<string | null>(() => exampleParam('code'));
  const [dialog, setDialog] = useState<{ open: boolean; editing?: string }>({ open: false });
  const current = shown === null ? undefined : store.list.find((m) => m.code === shown);
  const editing = store.list.find((m) => m.code === dialog.editing);

  const actions: RowActions = {
    open: (m) => setShown(m.code),
    edit: (m) => setDialog({ open: true, editing: m.code }),
    archive: async (m) => {
      const ok = await confirm({
        title: t('mf.archive.title', { name: m.name }),
        description: t('mf.archive.text', { n: m.medicineCount }),
        confirmLabel: t('mf.archive.confirm'),
        destructive: true,
        onConfirm: () => store.setStatus([m.code], 'archived'),
      });
      if (ok) notify(t('mf.archived', { name: m.name }), 'success');
    },
    restore: async (m) => {
      await store.setStatus([m.code], 'active');
      notify(t('mf.restored', { name: m.name }), 'success');
    },
  };

  const archiveMany = async (codes: string[]) => {
    const ok = await confirm({
      title: n('mf.archive.manyTitle', codes.length),
      description: t('mf.archive.manyText'),
      confirmLabel: t('mf.archive.confirm'),
      destructive: true,
      onConfirm: () => store.setStatus(codes, 'archived'),
    });
    if (ok) notify(n('mf.archivedMany', codes.length), 'success');
    return ok;
  };

  // save sends the dialog's form; a new manufacturer's page opens after it.
  const save = async (form: Parameters<typeof store.add>[0]) => {
    let saved: Manufacturer;
    if (editing) {
      saved = await store.update(editing.code, form);
      notify(t('mf.saved', { name: saved.name }), 'success');
    } else {
      saved = await store.add(form);
      notify(t('mf.added', { name: saved.name, code: saved.code }), 'success');
    }
    setShown(saved.code);
  };

  return (
    <ShopFrame page="manufacturers" pages={['manufacturers']} onNavigate={() => setShown(null)}>
      {current ? (
        <DetailView m={current} actions={actions} onBack={() => setShown(null)} />
      ) : (
        <ListView
          list={store.list}
          actions={actions}
          onAdd={() => setDialog({ open: true })}
          onArchiveMany={archiveMany}
        />
      )}
      <ManufacturerDialog
        open={dialog.open}
        onOpenChange={({ open }) => setDialog((d) => ({ ...d, open }))}
        editing={editing}
        list={store.list}
        onSave={save}
      />
    </ShopFrame>
  );
}
