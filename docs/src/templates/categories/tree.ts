import { type Category, LOW_STOCK, type Medicine } from './data';

// The rules of the category tree (no React here, so they are tested
// directly): two levels only, a group's count is its own medicines plus its
// sub-categories', and a category is archived only when it is empty.

// CategoryRow is one row of the list: the category and the medicines it
// holds, its sub-categories' included.
export interface CategoryRow {
  c: Category;
  count: number;
  subs: number;
}

export const isGroup = (c: Pick<Category, 'parent'>) => c.parent === null;

// active keeps the categories that are not archived.
export const active = (list: readonly Category[]) => list.filter((c) => c.status === 'active');

// subsOf lists a group's sub-categories that are not archived.
export const subsOf = (list: readonly Category[], id: string) => active(list).filter((c) => c.parent === id);

// groupsOf lists the groups: the only categories that can hold sub-categories.
export const groupsOf = (list: readonly Category[]) => active(list).filter(isGroup);

// medicinesOf gives the medicines of a category, a group's sub-categories'
// included.
export function medicinesOf(list: readonly Category[], meds: readonly Medicine[], id: string): Medicine[] {
  const ids = new Set([id, ...list.filter((c) => c.parent === id).map((c) => c.id)]);
  return meds.filter((m) => ids.has(m.category));
}

// rowsOf gives the list's rows, each with its medicine count.
export function rowsOf(list: readonly Category[], meds: readonly Medicine[]): CategoryRow[] {
  return active(list).map((c) => ({
    c,
    count: medicinesOf(list, meds, c.id).length,
    subs: isGroup(c) ? subsOf(list, c.id).length : 0,
  }));
}

// isLow: the medicine's stock is under LOW_STOCK (out of stock included).
export const isLow = (m: Pick<Medicine, 'stock'>) => LOW_STOCK > m.stock;

export interface MedicineStats {
  count: number;
  inStock: number;
  // low counts the medicines under LOW_STOCK, out the ones at 0 (low includes them).
  low: number;
  out: number;
  sold30: number;
}

// statsOf sums up a category's medicines for its summary tiles.
export function statsOf(meds: readonly Medicine[]): MedicineStats {
  return {
    count: meds.length,
    inStock: meds.filter((m) => m.stock > 0).length,
    low: meds.filter((m) => isLow(m)).length,
    out: meds.filter((m) => m.stock === 0).length,
    sold30: meds.reduce((sum, m) => sum + m.sold30, 0),
  };
}

// ArchiveCheck says whether a category can be archived: an archived category
// must not leave medicines or sub-categories without a home, so the user
// moves them first (the example refuses instead of asking where to move them).
export type ArchiveCheck = { ok: true } | { ok: false; reason: 'medicines' | 'subs'; n: number };

export function archiveCheck(list: readonly Category[], meds: readonly Medicine[], id: string): ArchiveCheck {
  const subs = subsOf(list, id).length;
  if (subs > 0) return { ok: false, reason: 'subs', n: subs };
  const n = medicinesOf(list, meds, id).length;
  return n > 0 ? { ok: false, reason: 'medicines', n } : { ok: true };
}

// noteOf is the list's Description: "Perlu resep" first when the category
// needs a prescription, then its own note ("Perlu resep · logo huruf K").
export function noteOf(c: Pick<Category, 'note' | 'rx'>, rxText: string): string {
  if (!c.rx) return c.note;
  return c.note ? `${rxText} · ${c.note[0].toLowerCase()}${c.note.slice(1)}` : rxText;
}
