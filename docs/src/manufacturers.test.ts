import { describe, expect, it } from 'vitest';
import { cityOf, countsOf, initialsOf, medicinesOf, startManufacturers } from './examples/apotek-sehat/inventory/manufacturers/data';
import { checkForm, formOf, type MfForm, nextCode, readForm } from './examples/apotek-sehat/inventory/manufacturers/form';
import { makers, product } from './examples/apotek-sehat/inventory/product-detail/data';

// The logic of the Manufacturers example (docs/src/examples/apotek-sehat/inventory/manufacturers):
// the add / edit form's checks, the code made when it is left empty, and the
// fake data behind the detail page's tiles.

const blank: MfForm = { code: '', name: '', phone: '', email: '', address: '', note: '' };
const form = (extra: Partial<MfForm>): MfForm => ({ ...blank, ...extra });

describe('checkForm', () => {
  it('asks for the name, the one required field', () => {
    expect(checkForm(blank, startManufacturers)).toEqual({ name: { key: 'mf.err.nameRequired' } });
  });
  it('lets every other field stay empty (the code is made)', () => {
    expect(checkForm(form({ name: 'Farma Sejahtera' }), startManufacturers)).toEqual({});
  });
  it('refuses a code another manufacturer has, in any case, naming it', () => {
    expect(checkForm(form({ name: 'X', code: 'pab-002' }), startManufacturers).code).toEqual({
      key: 'mf.err.codeTaken',
      vars: { code: 'PAB-002', name: 'Farma Nusantara' },
    });
  });
  it('keeps the code of the manufacturer being edited', () => {
    expect(checkForm(formOf(startManufacturers[0]), startManufacturers, 'PAB-001')).toEqual({});
  });
  it('checks the code, email and phone formats', () => {
    const errors = checkForm(form({ name: 'X', code: 'PAB 9', email: 'order@', phone: '021-abc' }), startManufacturers);
    expect(errors.code?.key).toBe('mf.err.codeFormat');
    expect(errors.email?.key).toBe('mf.err.email');
    expect(errors.phone?.key).toBe('mf.err.phone');
    expect(checkForm(form({ name: 'X', email: 'cs@farma.co.id', phone: '+62 (21) 489-2210' }), startManufacturers)).toEqual({});
  });
});

describe('nextCode', () => {
  it('is the next PAB number, made when the code is left empty', () => {
    expect(nextCode(startManufacturers)).toBe('PAB-006');
    expect(nextCode([{ code: 'PAB-009' }, { code: 'OWN-1' }])).toBe('PAB-010');
    expect(nextCode([])).toBe('PAB-001');
  });
});

describe('readForm', () => {
  it('reads and trims every field, missing ones as empty', () => {
    const data = new FormData();
    data.set('name', '  Farma Sejahtera ');
    data.set('code', '');
    expect(readForm(data)).toEqual(form({ name: 'Farma Sejahtera' }));
  });
});

describe('the data behind the detail page', () => {
  it('gives Kimia Sehat Nusantara the counts of the mockup: 84, 71 active, 63 in stock, 8 low', () => {
    expect(countsOf(startManufacturers[0])).toEqual({ total: 84, active: 71, archived: 13, inStock: 63, low: 8 });
  });
  it('starts its medicines with the ones the mockup shows', () => {
    expect(medicinesOf(startManufacturers[0]).slice(0, 5).map((m) => `${m.sku} ${m.stock}`)).toEqual([
      'AMX-500 320',
      'PCT-500 1240',
      'OMP-020 12',
      'CTM-004 600',
      'IBU-400 0',
    ]);
  });
  it('makes each manufacturer its own count of medicines, with unique SKUs', () => {
    for (const m of startManufacturers) {
      const meds = medicinesOf(m);
      expect(meds).toHaveLength(m.medicineCount);
      expect(new Set(meds.map((x) => x.sku)).size).toBe(meds.length);
    }
    expect(medicinesOf({ code: 'PAB-006', medicineCount: 0 })).toEqual([]);
  });
  it('reads the city from the address and the logo from the name', () => {
    expect(cityOf('Jl. Raya Bekasi Km 21, Jakarta Timur')).toBe('Jakarta Timur');
    expect(cityOf('Jl. Mawar 1')).toBe('');
    expect(initialsOf('Kimia Sehat Nusantara')).toBe('KS');
    expect(initialsOf('medika')).toBe('M');
  });
});

// The Product detail example links its Manufacturers tab to this example's
// detail pages, so both must name the same manufacturers by the same codes.
describe('the Product detail link', () => {
  it('names manufacturers this example has, by code and name', () => {
    for (const m of [...makers]) {
      expect(startManufacturers.find((x) => x.code === m.code)?.name).toBe(m.name);
    }
    expect(startManufacturers.some((x) => x.name === product.maker)).toBe(true);
  });
});
