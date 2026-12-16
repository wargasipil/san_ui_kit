import { describe, expect, it } from 'vitest';
import { type Category, LOW_STOCK, plannedCounts, startCategories, startMedicines } from './examples/apotek-sehat/inventory/categories/data';
import { type CatForm, categoryOf, checkForm, formOf, nextId, parentChoices, readForm } from './examples/apotek-sehat/inventory/categories/form';
import { messages } from './examples/apotek-sehat/inventory/categories/messages';
import { archiveCheck, groupsOf, isGroup, medicinesOf, noteOf, rowsOf, statsOf, subsOf } from './examples/apotek-sehat/inventory/categories/tree';

// The logic of the Categories example (docs/src/examples/apotek-sehat/inventory/categories): the
// tree's counts add up, it keeps two levels, the dialog's checks, and archive
// is refused while a category still holds medicines or sub-categories.

const list = startCategories;
const rows = rowsOf(list, startMedicines);
const row = (id: string) => rows.find((r) => r.c.id === id)!;
const byId = (id: string) => list.find((c) => c.id === id)!;
const form = (f: Partial<CatForm>): CatForm => ({ name: 'Obat mata', parent: '', note: '', rx: false, ...f });

describe('the tree adds up', () => {
  it('has the four groups of the mockup, in order, with their sub-categories', () => {
    expect(groupsOf(list).map((g) => g.name)).toEqual(['Obat bebas', 'Obat keras', 'Alat kesehatan', 'Kosmetik & perawatan']);
    expect(subsOf(list, 'otc').map((s) => s.name)).toEqual(['Analgesik & antipiretik', 'Batuk & flu', 'Vitamin & suplemen']);
    expect(subsOf(list, 'rx').map((s) => s.name)).toEqual(['Antibiotik', 'Antihipertensi', 'Antidiabetes']);
  });
  it('makes every category the planned number of medicines, each SKU once', () => {
    for (const c of list) expect(startMedicines.filter((m) => m.category === c.id).length, c.id).toBe(plannedCounts[c.id]);
    expect(new Set(startMedicines.map((m) => m.sku)).size).toBe(startMedicines.length);
  });
  it("counts a group's own medicines plus its sub-categories'", () => {
    for (const g of groupsOf(list)) {
      const subs = subsOf(list, g.id).reduce((sum, s) => sum + row(s.id).count, 0);
      expect(row(g.id).count, g.id).toBe(plannedCounts[g.id] + subs);
    }
    expect([row('otc').count, row('rx').count, row('dev').count, row('care').count]).toEqual([190, 134, 78, 55]);
    expect(rows.filter((r) => isGroup(r.c)).reduce((sum, r) => sum + r.count, 0)).toBe(startMedicines.length);
  });
  it('keeps two levels: every parent is a group', () => {
    for (const c of list.filter((x) => x.parent !== null)) expect(isGroup(byId(c.parent!)), c.id).toBe(true);
  });
  it("sums a category's stock for its tiles", () => {
    const s = statsOf(medicinesOf(list, startMedicines, 'otc-pain'));
    const meds = startMedicines.filter((m) => m.category === 'otc-pain');
    expect(s.count).toBe(38);
    expect(s.inStock).toBe(meds.filter((m) => m.stock > 0).length);
    expect(s.low).toBe(meds.filter((m) => m.stock < LOW_STOCK).length);
    expect(s.low).toBeGreaterThan(0);
    expect(s.out).toBeLessThanOrEqual(s.low);
    expect(s.sold30).toBe(meds.reduce((sum, m) => sum + m.sold30, 0));
  });
  it('writes "Perlu resep" first in the description of a category that needs one', () => {
    expect(noteOf(byId('rx'), 'Perlu resep')).toBe('Perlu resep · logo huruf K');
    expect(noteOf(byId('rx-abx'), 'Perlu resep')).toBe('Perlu resep');
    expect(noteOf(byId('otc'), 'Perlu resep')).toBe('Logo lingkaran hijau');
    expect(noteOf(byId('care'), 'Perlu resep')).toBe('');
  });
});

describe('archive', () => {
  it('is refused while the category holds medicines, with how many to move', () => {
    expect(archiveCheck(list, startMedicines, 'otc-pain')).toEqual({ ok: false, reason: 'medicines', n: 38 });
    expect(messages.id['cat.refuse.medicines']).toBe('Pindahkan dulu {n} obat');
  });
  it('is refused while a group has sub-categories', () => {
    expect(archiveCheck(list, startMedicines, 'otc')).toEqual({ ok: false, reason: 'subs', n: 3 });
  });
  it('is allowed for an empty category, and an archived sub no longer counts', () => {
    expect(archiveCheck(list, startMedicines, 'care-scent')).toEqual({ ok: true });
    const after = list.map((c) => (c.id === 'care-scent' ? { ...c, status: 'archived' as const } : c));
    expect(subsOf(after, 'care').length).toBe(2);
    expect(rowsOf(after, startMedicines).some((r) => r.c.id === 'care-scent')).toBe(false);
  });
});

describe('the dialog', () => {
  it('reads the form and fills it back from a category', () => {
    const data = new FormData();
    data.set('name', '  Obat mata ');
    data.set('parent', 'otc');
    data.set('note', '');
    data.set('rx', 'on');
    expect(readForm(data)).toEqual({ name: 'Obat mata', parent: 'otc', note: '', rx: true });
    expect(formOf(byId('rx-abx'))).toEqual({ name: 'Antibiotik', parent: 'rx', note: '', rx: true });
    expect(categoryOf(form({ parent: '' })).parent).toBeNull();
  });
  it('needs a name, unique under the same parent', () => {
    expect(checkForm(form({ name: '' }), list).name?.key).toBe('cat.err.nameRequired');
    expect(checkForm(form({ name: 'batuk & FLU', parent: 'otc' }), list).name?.key).toBe('cat.err.nameTaken');
    // the same name under another group is fine
    expect(checkForm(form({ name: 'Batuk & flu', parent: 'rx' }), list)).toEqual({});
    // editing keeps its own name
    expect(checkForm(formOf(byId('otc-cough')), list, byId('otc-cough'))).toEqual({});
  });
  it('offers only groups as parents, so the tree keeps two levels', () => {
    expect(parentChoices(list).map((g) => g.id)).toEqual(['otc', 'rx', 'dev', 'care']);
    expect(checkForm(form({ parent: 'otc-pain' }), list).parent?.key).toBe('cat.err.parentNotGroup');
    // a group with sub-categories stays a group
    expect(parentChoices(list, byId('otc'))).toEqual([]);
    expect(checkForm(form({ name: 'Obat bebas', parent: 'rx' }), list, byId('otc')).parent?.key).toBe('cat.err.groupHasSubs');
    // a sub-category may move to another group, never under itself
    expect(parentChoices(list, byId('otc-vit')).map((g) => g.id)).toEqual(['otc', 'rx', 'dev', 'care']);
  });
  it('numbers new categories K-001, K-002, ...', () => {
    expect(nextId(list)).toBe('K-001');
    expect(nextId([...list, { id: 'K-001' } as Category])).toBe('K-002');
  });
});
