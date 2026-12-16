import type { Vars } from '@wargasipil/san-ui-kit';
import type { Customer } from './data';
import type { CustKey } from './messages';

// The add / edit customer form's logic: reading the fields and the checks
// (answered next to each field, in the user's language), with the BPJS and
// NPWP numbers read as digits whatever the user typed between them. An app's
// server checks the same again.

export const fields = ['name', 'phone', 'bpjs', 'npwp', 'address', 'note'] as const;
export type Field = (typeof fields)[number];
export type CustForm = Record<Field, string>;

export interface FieldError {
  key: CustKey;
  vars?: Vars;
}
export type FormErrors = Partial<Record<Field, FieldError>>;

export function readForm(data: FormData): CustForm {
  const get = (f: Field) => String(data.get(f) ?? '').trim();
  return Object.fromEntries(fields.map((f) => [f, get(f)])) as CustForm;
}

// digitsOf keeps the digits of a number typed with spaces, dots or dashes.
export const digitsOf = (text: string) => text.replace(/[\s.-]/g, '');

// formOf fills the edit form from a customer, the numbers grouped as shown.
export function formOf(c: Customer): CustForm {
  return { name: c.name, phone: c.phone, bpjs: bpjsText(c.bpjs), npwp: npwpText(c.npwp), address: c.address, note: c.note };
}

const PHONE = /^[0-9 +()-]+$/;

// checkForm: a name; a phone of digits; a BPJS number of 13 digits and an
// NPWP of 15 or 16 digits (the new NPWP is the 16-digit NIK), when given.
export function checkForm(form: CustForm): FormErrors {
  const errors: FormErrors = {};
  if (form.name === '') errors.name = { key: 'cust.err.nameRequired' };
  if (form.phone !== '' && !PHONE.test(form.phone)) errors.phone = { key: 'cust.err.phone' };
  const bpjs = digitsOf(form.bpjs);
  if (bpjs !== '' && !/^\d{13}$/.test(bpjs)) errors.bpjs = { key: 'cust.err.bpjs', vars: { n: bpjs.replace(/\D/g, '').length } };
  const npwp = digitsOf(form.npwp);
  if (npwp !== '' && !/^(\d{15}|\d{16})$/.test(npwp)) errors.npwp = { key: 'cust.err.npwp', vars: { n: npwp.replace(/\D/g, '').length } };
  return errors;
}

// customerOf turns the saved form into the customer's fields, the numbers
// as digits only.
export function customerOf(form: CustForm): Pick<Customer, Field> {
  return { ...form, bpjs: digitsOf(form.bpjs), npwp: digitsOf(form.npwp) };
}

// nextId is the id given to a new customer.
export function nextId(list: readonly Pick<Customer, 'id'>[]): string {
  const numbers = list.map((c) => Number(/^C-(\d+)$/.exec(c.id)?.[1] ?? 0));
  return `C-${String(Math.max(0, ...numbers) + 1).padStart(4, '0')}`;
}

// bpjsText groups a BPJS number for reading: "0001 2345 6789 0".
export const bpjsText = (digits: string) => digits.replace(/(\d{4})(?=\d)/g, '$1 ');

// npwpText writes an NPWP the usual way: 15 digits as "01.234.567.8-901.000",
// 16 digits in groups of four.
export function npwpText(digits: string): string {
  if (/^\d{15}$/.test(digits)) return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d)(\d{3})(\d{3})$/, '$1.$2.$3.$4-$5.$6');
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}
