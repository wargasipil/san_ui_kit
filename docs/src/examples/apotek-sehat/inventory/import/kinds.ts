// The four imports of the shop and the columns of their files. One
// ImportDialog serves them all: each kind gives its columns (required ones
// first), what a value must look like, and the columns that match a row to a
// record the shop already has (a re-import then updates it instead of adding
// it twice).

export type ImportKind = 'products' | 'stock' | 'customers' | 'suppliers';
export const importKinds: readonly ImportKind[] = ['products', 'stock', 'customers', 'suppliers'];

export const isImportKind = (s: string | null): s is ImportKind => importKinds.includes(s as ImportKind);

// FieldType says how a value is checked: text (anything), number (whole
// number, "7000" or "7.000"), unit (one of the shop's units), sku (a
// medicine the shop has), warehouse (one of its warehouses), phone and date
// (YYYY-MM-DD).
export type FieldType = 'text' | 'number' | 'unit' | 'sku' | 'warehouse' | 'phone' | 'date';

// FieldId names a column; its name in the file comes from the messages
// (imp.h.<id>), in either language.
export type FieldId =
  | 'sku'
  | 'name'
  | 'unit'
  | 'price'
  | 'category'
  | 'warehouse'
  | 'qty'
  | 'batch'
  | 'expiry'
  | 'phone'
  | 'email'
  | 'address'
  | 'code'
  | 'terms';

export interface Field {
  id: FieldId;
  type: FieldType;
  required: boolean;
}

export interface KindSpec {
  kind: ImportKind;
  fields: readonly Field[];
  // key are the fields that match a row to an existing record.
  key: readonly FieldId[];
  // shown are the fields of the check table, in order.
  shown: readonly FieldId[];
}

const f = (id: FieldId, type: FieldType, required = true): Field => ({ id, type, required });

export const kindSpecs: Record<ImportKind, KindSpec> = {
  products: {
    kind: 'products',
    fields: [f('sku', 'text'), f('name', 'text'), f('unit', 'unit'), f('price', 'number'), f('category', 'text', false)],
    key: ['sku'],
    shown: ['sku', 'name', 'unit', 'price'],
  },
  stock: {
    kind: 'stock',
    fields: [
      f('sku', 'sku'),
      f('warehouse', 'warehouse'),
      f('qty', 'number'),
      f('batch', 'text', false),
      f('expiry', 'date', false),
    ],
    key: ['sku', 'warehouse'],
    shown: ['sku', 'warehouse', 'batch', 'qty'],
  },
  customers: {
    kind: 'customers',
    fields: [f('phone', 'phone'), f('name', 'text'), f('email', 'text', false), f('address', 'text', false)],
    key: ['phone'],
    shown: ['phone', 'name', 'email'],
  },
  suppliers: {
    kind: 'suppliers',
    fields: [f('code', 'text'), f('name', 'text'), f('phone', 'phone', false), f('terms', 'number', false)],
    key: ['code'],
    shown: ['code', 'name', 'phone', 'terms'],
  },
};

// The units a medicine is sold in (both languages' words for a bottle).
export const units = ['strip', 'box', 'botol', 'bottle', 'tube', 'sachet'] as const;

// numberFields are shown right-aligned; codeFields in the code font.
export const numberFields: readonly FieldId[] = ['price', 'qty', 'terms'];
export const codeFields: readonly FieldId[] = ['sku', 'code', 'batch'];
