import type { Vars } from '@wargasipil/san-ui-kit';
import { startSuppliers, type Supplier } from './data';
import type { SupKey } from './messages';

// The add / edit supplier form's logic: reading the fields, the checks
// (answered next to each field, in the user's language) and the code made
// when it is left empty. An app's server checks the same again.

export const fields = [
  'code',
  'name',
  'phone',
  'email',
  'address',
  'city',
  'termDays',
  'bank',
  'accountNo',
  'holder',
] as const;
export type Field = (typeof fields)[number];
export type SupForm = Record<Field, string>;

export interface FieldError {
  key: SupKey;
  vars?: Vars;
}
export type FormErrors = Partial<Record<Field, FieldError>>;

export function readForm(data: FormData): SupForm {
  const get = (f: Field) => String(data.get(f) ?? '').trim();
  return Object.fromEntries(fields.map((f) => [f, get(f)])) as SupForm;
}

// formOf fills the edit form from a supplier.
export function formOf(s: Supplier): SupForm {
  const { code, name, phone, email, address, city, bank, accountNo, holder } = s;
  return { code, name, phone, email, address, city, termDays: String(s.termDays), bank, accountNo, holder };
}

const CODE = /^[A-Za-z0-9-]+$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9 +()-]+$/;
const ACCOUNT = /^[0-9 .-]+$/;

// checkForm answers each field that needs it. `others` are the suppliers the
// code must not clash with; `editing` is the code of the one being edited.
export function checkForm(form: SupForm, others: readonly Supplier[], editing?: string): FormErrors {
  const errors: FormErrors = {};
  if (form.name === '') errors.name = { key: 'sup.err.nameRequired' };
  if (form.code !== '') {
    const code = form.code.toUpperCase();
    const clash = others.find((s) => s.code.toUpperCase() === code && s.code !== editing);
    if (!CODE.test(form.code)) errors.code = { key: 'sup.err.codeFormat' };
    else if (clash) errors.code = { key: 'sup.err.codeTaken', vars: { code, name: clash.name } };
  }
  if (form.email !== '' && !EMAIL.test(form.email)) errors.email = { key: 'sup.err.email' };
  if (form.phone !== '' && !PHONE.test(form.phone)) errors.phone = { key: 'sup.err.phone' };
  if (form.termDays !== '' && !(/^\d+$/.test(form.termDays) && Number(form.termDays) <= 180)) {
    errors.termDays = { key: 'sup.err.termDays' };
  }
  if (form.accountNo !== '' && !ACCOUNT.test(form.accountNo)) errors.accountNo = { key: 'sup.err.accountNo' };
  return errors;
}

// nextCode is the code made for a supplier saved without one: the highest
// PEM number plus one ("PEM-006" after PEM-005).
export function nextCode(list: readonly Pick<Supplier, 'code'>[] = startSuppliers): string {
  const numbers = list.map((s) => Number(/^PEM-(\d+)$/i.exec(s.code)?.[1] ?? 0));
  return `PEM-${String(Math.max(0, ...numbers) + 1).padStart(3, '0')}`;
}

// DEFAULT_TERM is the payment term of a supplier saved without one.
export const DEFAULT_TERM = 30;

// supplierOf turns the saved form into the supplier's fields.
export function supplierOf(form: SupForm, code: string): Omit<Supplier, 'status' | 'added' | 'addedBy'> {
  return { ...form, code, termDays: form.termDays === '' ? DEFAULT_TERM : Number(form.termDays) };
}
