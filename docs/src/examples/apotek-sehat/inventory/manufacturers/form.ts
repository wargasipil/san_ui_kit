import type { Vars } from '@wargasipil/san-ui-kit';
import { type Manufacturer, startManufacturers } from './data';
import type { MfKey } from './messages';

// The add / edit form's logic: reading the fields, the checks (answered next
// to each field, in the user's language) and the code made when it is left
// empty. An app's server checks the same again.

export const fields = ['code', 'name', 'phone', 'email', 'address', 'note'] as const;
export type Field = (typeof fields)[number];
export type MfForm = Record<Field, string>;

export interface FieldError {
  key: MfKey;
  vars?: Vars;
}
export type FormErrors = Partial<Record<Field, FieldError>>;

export function readForm(data: FormData): MfForm {
  const get = (f: Field) => String(data.get(f) ?? '').trim();
  return Object.fromEntries(fields.map((f) => [f, get(f)])) as MfForm;
}

// formOf fills the edit form from a manufacturer.
export function formOf(m: Manufacturer): MfForm {
  return { code: m.code, name: m.name, phone: m.phone, email: m.email, address: m.address, note: m.note };
}

const CODE = /^[A-Za-z0-9-]+$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9 +()-]+$/;

// checkForm answers each field that needs it. `others` are the manufacturers
// the code must not clash with; `editing` is the code of the one being edited.
export function checkForm(form: MfForm, others: readonly Manufacturer[], editing?: string): FormErrors {
  const errors: FormErrors = {};
  if (form.name === '') errors.name = { key: 'mf.err.nameRequired' };
  if (form.code !== '') {
    const code = form.code.toUpperCase();
    const clash = others.find((m) => m.code.toUpperCase() === code && m.code !== editing);
    if (!CODE.test(form.code)) errors.code = { key: 'mf.err.codeFormat' };
    else if (clash) errors.code = { key: 'mf.err.codeTaken', vars: { code, name: clash.name } };
  }
  if (form.email !== '' && !EMAIL.test(form.email)) errors.email = { key: 'mf.err.email' };
  if (form.phone !== '' && !PHONE.test(form.phone)) errors.phone = { key: 'mf.err.phone' };
  return errors;
}

// nextCode is the code made for a manufacturer saved without one: the
// highest PAB number plus one ("PAB-006" after PAB-005).
export function nextCode(list: readonly Pick<Manufacturer, 'code'>[] = startManufacturers): string {
  const numbers = list.map((m) => Number(/^PAB-(\d+)$/i.exec(m.code)?.[1] ?? 0));
  return `PAB-${String(Math.max(0, ...numbers) + 1).padStart(3, '0')}`;
}
