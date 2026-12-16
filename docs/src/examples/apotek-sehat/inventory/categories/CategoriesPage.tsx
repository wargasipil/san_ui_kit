import { confirm, notify, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { ShopFrame } from '../../shared/ShopFrame';
import { exampleParam } from '../../shared/links';
import type { Category } from './data';
import type { CatForm } from './form';
import type { CatKey } from './messages';
import { CategoryDialog } from './parts/CategoryDialog';
import { DetailView } from './parts/DetailView';
import { ListView } from './parts/ListView';
import type { RowActions } from './parts/RowMenu';
import { archiveCheck, isGroup, rowsOf } from './tree';
import { useCategories } from './useCategories';

interface DialogState {
  open: boolean;
  // editing is the id of the category being edited; parent starts a new
  // sub-category under that group.
  editing?: string;
  parent?: string;
}

// The groups shown open at the start: the last two start closed.
const startOpen = ['otc', 'rx'];

// The medicine categories of a pharmacy (Inventory > Categories), in one example:
//   - the list (guidelines section 6, rule 1, and the tree guideline): search,
//     "...", the open table as a tree of groups and their sub-categories with
//     each one's description and medicine count; no fast button on the rows;
//   - the detail page (section 5, "Detail pages"): Summary, then Contents with
//     the medicines and, on a group, its sub-categories;
//   - the dialog Add / Edit category (section 6, "Creating things"): two
//     levels only, so the parent is a group or none.
// Archiving is refused while the category still holds medicines or
// sub-categories: the message says how many to move first.
// An app has a route for the list and one per category (/categories/otc-pain);
// here a state switches between them.
export default function CategoriesPage() {
  const { t, n } = useT<CatKey>();
  const store = useCategories();
  const [shown, setShown] = useState<string | null>(() => exampleParam('id'));
  const [tab, setTab] = useState(() => exampleParam('tab') ?? 'summary');
  const [expanded, setExpanded] = useState<string[]>(startOpen);
  const [dialog, setDialog] = useState<DialogState>({ open: false });
  const current = shown === null ? undefined : store.list.find((c) => c.id === shown && c.status === 'active');
  const editing = store.list.find((c) => c.id === dialog.editing);

  const open = (id: string) => {
    setShown(id);
    setTab('summary');
  };

  const actions: RowActions = {
    open: (c) => open(c.id),
    edit: (c) => setDialog({ open: true, editing: c.id }),
    addSub: (g) => setDialog({ open: true, parent: g.id }),
    archive: async (c) => {
      const check = archiveCheck(store.list, store.medicines, c.id);
      if (!check.ok) {
        // Refused: the category would leave its medicines or sub-categories
        // without a home. The user moves them first.
        const title = check.reason === 'medicines' ? n('cat.refuse.medicines', check.n) : n('cat.refuse.subs', check.n);
        const text = check.reason === 'medicines' ? 'cat.refuse.medicinesText' : 'cat.refuse.subsText';
        notify(title, 'warning', t(text, { name: c.name }));
        return;
      }
      const ok = await confirm({
        title: t('cat.archive.title', { name: c.name }),
        description: t('cat.archive.text'),
        confirmLabel: t('cat.archive.confirm'),
        destructive: true,
        onConfirm: () => store.archive(c.id),
      });
      if (ok) {
        notify(t('cat.archived', { name: c.name }), 'success');
        setShown(null);
      }
    },
  };

  // save sends the dialog's form; the saved category's page opens after it,
  // and its group opens in the list, so a new sub-category shows under it.
  const save = async (form: CatForm) => {
    let saved: Category;
    if (editing) {
      saved = await store.update(editing.id, form);
      notify(t('cat.saved', { name: saved.name }), 'success');
    } else {
      saved = await store.add(form);
      notify(t('cat.added', { name: saved.name }), 'success');
    }
    const group = saved.parent;
    if (group !== null) setExpanded((e) => (e.includes(group) ? e : [...e, group]));
    open(saved.id);
  };

  const rows = useMemo(() => rowsOf(store.list, store.medicines), [store.list, store.medicines]);

  return (
    <ShopFrame page="categories" pages={['categories']} onNavigate={() => setShown(null)}>
      {current ? (
        <DetailView
          c={current}
          store={store}
          tab={tab}
          onTabChange={setTab}
          handlers={{
            edit: () => actions.edit(current),
            addSub: isGroup(current) ? () => actions.addSub(current) : undefined,
            archive: () => actions.archive(current),
          }}
          onOpen={open}
          onBack={() => setShown(null)}
        />
      ) : (
        <ListView
          rows={rows}
          actions={actions}
          expanded={expanded}
          onExpandedChange={setExpanded}
          onAdd={() => setDialog({ open: true })}
        />
      )}
      <CategoryDialog
        open={dialog.open}
        onOpenChange={({ open: o }) => setDialog((d) => ({ ...d, open: o }))}
        list={store.list}
        editing={editing}
        parent={dialog.parent}
        onSave={save}
      />
    </ShopFrame>
  );
}
