import { type Column, type I18n } from '@wargasipil/san-ui-kit';
import type { CatKey } from './messages';
import { CategoryCell } from './parts/CategoryCell';
import { type RowActions, RowMenu } from './parts/RowMenu';
import { type CategoryRow, isGroup, noteOf } from './tree';

export type CatColumn = 'name' | 'note' | 'count' | 'actions';
// The columns a user can hide in the toolbar's "..." menu.
export const optionalColumns = ['note', 'count'] as const;
export type OptionalColumn = (typeof optionalColumns)[number];

interface ColumnsOptions extends Pick<I18n<CatKey>, 't' | 'n'> {
  actions: RowActions;
  hidden: ReadonlySet<OptionalColumn>;
  // open are the groups shown open (their folder icon opens too).
  open: ReadonlySet<string>;
  // phone: the cards' layout, one card per category.
  phone: boolean;
}

// columnsOf gives the tree list's columns (guidelines section 6, rule 1 and
// the tree guideline): the category (a group's folder, a sub-category's tag,
// groups in bold), its description ("Prescription only" first when it needs
// one), the medicine count (right) and the "...". On phones a card shows the
// name with the description and the count under it, and the "...".
export function columnsOf({ t, n, actions, hidden, open, phone }: ColumnsOptions): Column<CategoryRow, CatColumn>[] {
  const note = (r: CategoryRow) => noteOf(r.c, t('cat.rx'));
  const menu: Column<CategoryRow, CatColumn> = {
    key: 'actions',
    // The "..." column has no heading (the menu button names itself).
    header: '',
    cell: (r) => <RowMenu row={r} actions={actions} />,
    sortable: false,
    width: '3rem',
    card: 'badge',
  };
  const name: Column<CategoryRow, CatColumn> = {
    key: 'name',
    header: t('cat.col.name'),
    value: (r) => r.c.name,
    cell: (r) => (
      <CategoryCell
        c={r.c}
        open={open.has(r.c.id)}
        lines={phone ? [note(r), n('cat.countShort', r.count)].filter(Boolean) : []}
      />
    ),
    card: 'title',
  };
  if (phone) return [name, menu];
  const all: Column<CategoryRow, CatColumn>[] = [
    name,
    { key: 'note', header: t('cat.col.note'), value: note, cell: (r) => note(r) || '' },
    { key: 'count', header: t('cat.col.count'), value: (r) => r.count, numeric: true },
    menu,
  ];
  return all.filter((c) => !hidden.has(c.key as OptionalColumn));
}

// groupKeys lists the groups among the rows (what the tree can open).
export const groupKeys = (rows: readonly CategoryRow[]) => rows.filter((r) => isGroup(r.c)).map((r) => r.c.id);
