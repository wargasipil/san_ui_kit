import { passesPasswordRules, type Vars } from '@wargasipil/san-ui-kit';
import type { Branch, Role, User } from './data';
import type { UserKey } from './messages';

// The add / edit user form's logic: reading the fields and the checks
// (answered next to each field, in the user's language). The email must
// look like one and belong to no other account. A new account gets an
// invitation by email (the default) or a temporary password that meets the
// kit's password rules. An app's server checks the same again.

export const fields = ['name', 'email', 'role', 'branch', 'password'] as const;
export type Field = (typeof fields)[number];

export interface UserForm {
  name: string;
  email: string;
  role: Role;
  branch: Branch;
  // invite sends an invitation link; without it, password is the temporary one.
  invite: boolean;
  password: string;
}

export interface FieldError {
  key: UserKey;
  vars?: Vars;
}
export type FormErrors = Partial<Record<Field, FieldError>>;

// readForm reads the dialog. A locked role select (the owner's) sends
// nothing: the role then stays as it was.
export function readForm(data: FormData, editing?: User): UserForm {
  const get = (f: string) => String(data.get(f) ?? '').trim();
  return {
    name: get('name'),
    email: get('email').toLowerCase(),
    role: (get('role') || editing?.role || 'cashier') as Role,
    branch: (get('branch') || editing?.branch || 'all') as Branch,
    invite: data.get('invite') !== null,
    password: String(data.get('password') ?? ''),
  };
}

// formOf fills the edit form from a user.
export const formOf = (u: User): UserForm => ({
  name: u.name,
  email: u.email,
  role: u.role,
  branch: u.branch,
  invite: true,
  password: '',
});

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

// isEmail: something before the @, a domain with a dot after it, no spaces.
export const isEmail = (text: string) => EMAIL.test(text);

// emailTaken: another account already uses the email (case does not count).
export const emailTaken = (list: readonly User[], email: string, editing?: User) =>
  list.some((u) => u.id !== editing?.id && u.email.toLowerCase() === email.toLowerCase());

// checkForm: a name; a free email that looks like one; a temporary password
// that meets the rules when a new account gets no invitation.
export function checkForm(form: UserForm, list: readonly User[], editing?: User): FormErrors {
  const errors: FormErrors = {};
  if (form.name === '') errors.name = { key: 'user.err.nameRequired' };
  if (form.email === '') errors.email = { key: 'user.err.emailRequired' };
  else if (!isEmail(form.email)) errors.email = { key: 'user.err.emailFormat' };
  else if (emailTaken(list, form.email, editing)) errors.email = { key: 'user.err.emailTaken' };
  if (!editing && !form.invite) {
    if (form.password === '') errors.password = { key: 'user.err.passwordRequired' };
    else if (!passesPasswordRules(form.password)) errors.password = { key: 'user.err.passwordRules' };
  }
  return errors;
}

// userOf turns the saved form into the user's fields. The owner keeps the
// owner's role and every branch.
export function userOf(form: UserForm, editing?: User): Pick<User, 'name' | 'email' | 'role' | 'branch'> {
  if (editing?.role === 'owner') return { name: form.name, email: form.email, role: 'owner', branch: 'all' };
  return { name: form.name, email: form.email, role: form.role, branch: form.branch };
}

// nextId is the id given to a new user.
export function nextId(list: readonly Pick<User, 'id'>[]): string {
  const numbers = list.map((u) => Number(/^U-(\d+)$/.exec(u.id)?.[1] ?? 0));
  return `U-${String(Math.max(0, ...numbers) + 1).padStart(2, '0')}`;
}
