import { describe, expect, it } from 'vitest';
import { cheapestPrice, checkForm, checkUnits, errorsIn, makeSku, sectionOf } from './examples/apotek-sehat/inventory/products/checks';
import { categories, categoryPath, inCategory, needsRx, subCategories } from './examples/apotek-sehat/inventory/products/choices';
import { LOW_STOCK, type Product, startProducts, today } from './examples/apotek-sehat/inventory/products/data';
import {
  applyFilter,
  daysUntil,
  expiresSoon,
  expiryBadge,
  filterCount,
  noFilter,
  searchFields,
  stockState,
} from './examples/apotek-sehat/inventory/products/filter';
import {
  addUnit,
  changeUnit,
  emptyForm,
  formOf,
  type ProductForm,
  removeUnit,
  sameForm,
  wholeNumber,
  withCategory,
} from './examples/apotek-sehat/inventory/products/form';
import { messages } from './examples/apotek-sehat/inventory/products/messages';
import { productOf } from './examples/apotek-sehat/inventory/products/useProducts';

// The logic of the Products example (docs/src/examples/apotek-sehat/inventory/products): the
// demo data adds up, the list's filter, search and badges (against the
// example's clock, 13 December 2026), and the add / edit form's checks:
// required fields, the price of a bigger unit, the opening stock and the
// SKU made from the name.

const list = startProducts;
const bySku = (sku: string) => list.find((p) => p.sku === sku)!;
const ymd = (year: number, month: number, day: number) => ({ year, month, day });
const skus = (rows: readonly Product[]) => rows.map((p) => p.sku);

// A valid new medicine: Cetirizine with tablet / strip / box, as in the mockup but with a fair strip price.
function cetirizine(change: Partial<ProductForm> = {}): ProductForm {
  let f = withCategory({ ...emptyForm(), name: 'Cetirizine 10 mg' }, 'otc-cough');
  f = changeUnit(f, 1, { name: 'Tablet', price: 1_500 });
  f = addUnit(f);
  f = changeUnit(f, 2, { name: 'Strip', contains: '10', price: 15_000 });
  f = addUnit(f);
  f = changeUnit(f, 3, { name: 'Box', contains: '10', price: 150_000 });
  return { ...f, ...change };
}

describe('the demo data', () => {
  it('has between 25 and 40 medicines, each SKU and barcode once', () => {
    expect(list.length).toBe(33);
    expect(new Set(skus(list)).size).toBe(list.length);
    expect(new Set(list.map((p) => p.barcode)).size).toBe(list.length);
  });
  it('puts every medicine in a sub-category of the Categories example, Rx when it is Obat keras', () => {
    for (const p of list) {
      expect(subCategories.some((s) => s.id === p.category), p.sku).toBe(true);
      expect(p.rx, p.sku).toBe(needsRx(p.category));
    }
    expect(categories.filter((c) => c.parent === null).map((c) => c.name)).toEqual([
      'Obat bebas',
      'Obat keras',
      'Alat kesehatan',
      'Kosmetik & perawatan',
    ]);
  });
  it('passes its own unit price check (no bigger unit is cheaper than what it holds)', () => {
    for (const p of list) expect(checkUnits(formOf(p)), p.sku).toEqual({});
  });
  it('shows medicines low and out of stock, and no batch where there is no stock', () => {
    expect(list.filter((p) => stockState(p) === 'out').map((p) => p.sku)).toEqual(['IBU-400', 'MIK-1000', 'BSP-005']);
    expect(skus(list.filter((p) => stockState(p) === 'low'))).toEqual(['DKG-060', 'ZNC-020', 'AZT-500', 'CPT-025', 'TSD-001']);
    for (const p of list.filter((x) => x.stock === 0)) expect(p.expiry, p.sku).toBeNull();
  });
});

describe('stock and expiry badges', () => {
  it('marks stock low under LOW_STOCK and out at 0', () => {
    expect(stockState({ stock: 0 })).toBe('out');
    expect(stockState({ stock: 1 })).toBe('low');
    expect(stockState({ stock: LOW_STOCK - 1 })).toBe('low');
    expect(stockState({ stock: LOW_STOCK })).toBe('ok');
  });
  it('counts days from the demo clock (13 Dec 2026)', () => {
    expect(daysUntil(today, today)).toBe(0);
    expect(daysUntil(ymd(2026, 12, 14), today)).toBe(1);
    expect(daysUntil(ymd(2026, 12, 10), today)).toBe(-3);
    expect(daysUntil(ymd(2027, 1, 10), today)).toBe(28);
  });
  it('is red under a month, amber for 1 and 2 months, nothing from 3 months on', () => {
    expect(expiryBadge(null, today)).toBeNull();
    expect(expiryBadge(today, today)).toEqual({ tone: 'red', kind: 'expired' });
    expect(expiryBadge(ymd(2026, 12, 1), today)).toEqual({ tone: 'red', kind: 'expired' });
    expect(expiryBadge(ymd(2027, 1, 10), today)).toEqual({ tone: 'red', kind: 'underMonth' }); // 28 days
    expect(expiryBadge(ymd(2027, 1, 11), today)).toEqual({ tone: 'red', kind: 'underMonth' }); // 29 days
    expect(expiryBadge(ymd(2027, 1, 12), today)).toEqual({ tone: 'amber', kind: 'months', months: 1 }); // 30 days
    expect(expiryBadge(ymd(2027, 2, 14), today)).toEqual({ tone: 'amber', kind: 'months', months: 2 }); // 63 days
    expect(expiryBadge(ymd(2027, 3, 12), today)).toEqual({ tone: 'amber', kind: 'months', months: 2 }); // 89 days
    expect(expiryBadge(ymd(2027, 3, 13), today)).toBeNull(); // 90 days
    expect(expiryBadge(ymd(2027, 8, 18), today)).toBeNull();
  });
  it('shows the mockup rows: Paracetamol under a month, Amoxicillin 2 months', () => {
    expect(expiryBadge(bySku('PCT-500').expiry, today)?.kind).toBe('underMonth');
    expect(expiryBadge(bySku('AMX-500').expiry, today)).toEqual({ tone: 'amber', kind: 'months', months: 2 });
    expect(expiryBadge(bySku('MTF-500').expiry, today)).toBeNull();
  });
});

describe('the list filter and search', () => {
  it('shows everything without a filter', () => {
    expect(applyFilter(list, noFilter, today)).toHaveLength(list.length);
    expect(filterCount(noFilter)).toBe(0);
  });
  it('filters by a whole group or by one sub-category', () => {
    const rx = applyFilter(list, { ...noFilter, category: 'rx' }, today);
    expect(rx.length).toBe(11);
    expect(rx.every((p) => p.category.startsWith('rx-'))).toBe(true);
    expect(skus(applyFilter(list, { ...noFilter, category: 'rx-dm' }, today))).toEqual(['MTF-500', 'GLB-005', 'GLM-002']);
    expect(inCategory('rx-abx', 'rx')).toBe(true);
    expect(inCategory('rx-abx', 'otc')).toBe(false);
    expect(categoryPath('rx-abx')).toBe('Obat keras › Antibiotik');
    expect(categoryPath('rx')).toBe('Obat keras');
  });
  it('filters by stock and by expiry within 3 months, and counts the filters on', () => {
    expect(skus(applyFilter(list, { ...noFilter, stock: 'out' }, today))).toEqual(['IBU-400', 'MIK-1000', 'BSP-005']);
    const low = applyFilter(list, { ...noFilter, stock: 'low' }, today);
    expect(low.every((p) => p.stock > 0 && LOW_STOCK > p.stock)).toBe(true);
    const soon = applyFilter(list, { ...noFilter, soon: true }, today);
    expect(soon.every((p) => expiresSoon(p.expiry, today))).toBe(true);
    expect(skus(soon).sort()).toEqual(['AMX-500', 'CPR-500', 'CPT-025', 'GLB-005', 'KAL-500', 'PCS-120', 'PCT-500', 'SBA-100', 'TBS-050']);
    const all = { category: 'rx', stock: 'low' as const, soon: false };
    expect(skus(applyFilter(list, all, today))).toEqual(['AZT-500', 'CPT-025']);
    expect(filterCount(all)).toBe(2);
    expect(filterCount({ category: 'otc', stock: 'out', soon: true })).toBe(3);
  });
  it('searches the name, the SKU and the barcode', () => {
    const fields = searchFields(bySku('AMX-500'));
    expect(fields).toEqual(['Amoxicillin 500 mg', 'AMX-500', '8991234500158']);
    const hit = (q: string) => skus(list.filter((p) => searchFields(p).join(' ').toLowerCase().includes(q.toLowerCase())));
    expect(hit('8991234500158')).toEqual(['AMX-500']);
    expect(hit('amx')).toEqual(['AMX-500']);
    expect(hit('amlodipine')).toEqual(['AML-005', 'AML-010']);
  });
});

describe('the add / edit form', () => {
  it('starts empty with one base unit row and opening stock off', () => {
    const f = emptyForm();
    expect(f.units).toHaveLength(1);
    expect(f.quantity).toBe('');
    expect(sameForm(f, emptyForm())).toBe(true);
    expect(sameForm({ ...f, name: 'x' }, f)).toBe(false);
  });
  it('requires a name and a category', () => {
    const errors = checkForm(emptyForm(), list, today);
    expect(errors.name).toEqual({ key: 'prod.err.nameRequired' });
    expect(errors.category).toEqual({ key: 'prod.err.categoryRequired' });
    expect(errors['unit.1.name']).toEqual({ key: 'prod.err.unitRequired' });
    expect(errors['unit.1.price']).toEqual({ key: 'prod.err.priceRequired' });
    expect(errorsIn(errors, 'info')).toBe(2);
    expect(errorsIn(errors, 'units')).toBe(2);
    expect(checkForm(cetirizine(), list, today)).toEqual({});
  });
  it('refuses a strip cheaper than ten tablets, with the mockup text', () => {
    const f = changeUnit(cetirizine(), 2, { price: 12_000 });
    const errors = checkForm(f, list, today);
    expect(Object.keys(errors)).toEqual(['unit.2.price']);
    expect(errors['unit.2.price']).toEqual({ key: 'prod.err.cheaper', vars: { n: 10, unit: 'tablet' } });
    expect(sectionOf('unit.2.price')).toBe('units');
    expect(messages.id['prod.err.cheaper'].replace('{n}', '10').replace('{unit}', 'tablet')).toBe(
      'Lebih murah dari 10 × tablet: periksa lagi',
    );
    // exactly ten tablets is fine; the box checks against the strip
    expect(checkUnits(changeUnit(cetirizine(), 2, { price: 15_000 }))).toEqual({});
    expect(checkUnits(changeUnit(cetirizine(), 3, { price: 149_999 }))['unit.3.price']?.vars).toEqual({ n: 10, unit: 'strip' });
    expect(cheapestPrice(10, 1_500)).toBe(15_000);
    expect(cheapestPrice(10, null)).toBeNull();
  });
  it('wants a bigger unit to hold at least 2, named once', () => {
    expect(checkUnits(changeUnit(cetirizine(), 2, { contains: '1' }))['unit.2.contains']?.key).toBe('prod.err.contains');
    expect(checkUnits(changeUnit(cetirizine(), 2, { contains: 'sepuluh' }))['unit.2.contains']?.key).toBe('prod.err.contains');
    expect(checkUnits(changeUnit(cetirizine(), 3, { name: 'strip' }))['unit.3.name']?.key).toBe('prod.err.unitTwice');
    expect(wholeNumber('1.000')).toBe(1000);
    expect(wholeNumber('2,5')).toBeNull();
  });
  it('adds and removes unit rows, never the base one', () => {
    const f = cetirizine();
    expect(removeUnit(f, 1)).toBe(f);
    expect(removeUnit(f, 2).units.map((u) => u.name)).toEqual(['Tablet', 'Box']);
    expect(addUnit(f).units.map((u) => u.key)).toEqual([1, 2, 3, 4]);
  });
  it('refuses a taken name, SKU or barcode, and a barcode that is not 8 to 14 digits', () => {
    expect(checkForm(cetirizine({ name: 'amoxicillin 500 MG' }), list, today).name?.key).toBe('prod.err.nameTaken');
    expect(checkForm(cetirizine({ sku: 'pct-500' }), list, today).sku?.key).toBe('prod.err.skuTaken');
    expect(checkForm(cetirizine({ barcode: '8991234500158' }), list, today).barcode?.key).toBe('prod.err.barcodeTaken');
    expect(checkForm(cetirizine({ barcode: '12345' }), list, today).barcode?.key).toBe('prod.err.barcodeDigits');
    // editing a medicine does not trip over its own name, SKU and barcode
    expect(checkForm(formOf(bySku('AMX-500')), list, today, 'AMX-500')).toEqual({});
  });
  it('wants a batch and a future expiry with an opening stock', () => {
    expect(checkForm(cetirizine({ quantity: '0' }), list, today).quantity?.key).toBe('prod.err.quantity');
    const errors = checkForm(cetirizine({ quantity: '200' }), list, today);
    expect(errors.batch?.key).toBe('prod.err.batchRequired');
    expect(errors.expiry?.key).toBe('prod.err.expiryRequired');
    expect(errorsIn(errors, 'stock')).toBe(2);
    expect(checkForm(cetirizine({ quantity: '200', batch: 'B1', expiry: today }), list, today).expiry?.key).toBe('prod.err.expiryPast');
    expect(checkForm(cetirizine({ quantity: '200', batch: 'B1', expiry: ymd(2028, 6, 30) }), list, today)).toEqual({});
  });
  it('lets Prescription only follow the category until it is switched by hand', () => {
    const f = withCategory(emptyForm(), 'rx-abx');
    expect(f.rx).toBe(true);
    expect(withCategory(f, 'otc-pain').rx).toBe(false);
    const own = { ...f, rx: false, rxSet: true };
    expect(withCategory(own, 'rx-bp').rx).toBe(false);
  });
  it('makes an SKU from the name when it is left empty', () => {
    expect(makeSku('Cetirizine 10 mg', skus(list))).toBe('CET-010');
    expect(makeSku('Paracetamol 500 mg', skus(list))).toBe('PAR-500');
    expect(makeSku('Amoxicillin 500 mg', ['AMO-500', 'AMO-500-2'])).toBe('AMO-500-3');
    expect(makeSku('Kasa gulung', [])).toBe('KAS-001');
  });
  it('fills the edit page from a medicine and saves it back unchanged', () => {
    const p = bySku('AZT-500');
    const f = formOf(p);
    expect(f.units.map((u) => [u.name, u.contains, u.price])).toEqual([
      ['Tablet', '', 15_000],
      ['Strip', '3', 45_000],
    ]);
    expect(productOf(f, p.sku, p)).toEqual(p);
  });
  it('gives a new medicine its opening stock and expiry', () => {
    const made = productOf(cetirizine({ quantity: '200', batch: 'B1', expiry: ymd(2028, 6, 30) }), 'CET-010');
    expect(made.stock).toBe(200);
    expect(made.expiry).toEqual(ymd(2028, 6, 30));
    expect(made.units.map((u) => u.contains)).toEqual([1, 10, 10]);
    expect(productOf(cetirizine(), 'CET-010').expiry).toBeNull();
  });
});
