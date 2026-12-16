import type { Vars } from '@wargasipil/san-ui-kit';
import type { Category } from './data';
import type { CatKey } from './messages';
import { groupsOf, subsOf } from './tree';

// The add / edit category form's logic: reading the fields and the checks
// (answered next to each field, in the user's language). Only two levels
// exist: a parent must be a group, and a group that has sub-categories
// cannot move under another one. An app's server checks the same again.

export const fields = ['name', 'parent', 'note'] as const;
export type Field = (typeof fields)[number];

export interface CatForm {
  name: string;
  // parent is a group's id, or '' for a new group.
  parent: string;
  note: string;
  rx: boolean;
}

export interface FieldError {
  key: CatKey;
  vars?: Vars;
}
export type FormErrors = Partial<Record<Field, FieldError>>;

export function readForm(data: FormData): CatForm {
  const get = (f: string) => String(data.get(f) ?? '').trim();
  return { name: get('name'), parent: get('parent'), note: get('note'), rx: data.get('rx') !== null };
}

// formOf fills the edit form from a category.
export const formOf = (c: Category): CatForm => ({ name: c.name, parent: c.parent ?? '', note: c.note, rx: c.rx });

// parentChoices are the groups a category may sit under: every group but
// itself. A group with sub-categories gets none (it stays a group).
export function parentChoices(list: readonly Category[], editing?: Category): Category[] {
  if (editing && subsOf(list, editing.id).length > 0) return [];
  return groupsOf(list).filter((g) => g.id !== editing?.id);
}

const same = (a: string, b: string) => a.localeCompare(b, 'id', { sensitivity: 'base' }) === 0;

// checkForm: a name, not used by another category under the same parent; a
// parent that is a group (never a sub-category, so the tree keeps two
// levels); a group with sub-categories keeps no parent.
export function checkForm(form: CatForm, list: readonly Category[], editing?: Category): FormErrors {
  const errors: FormErrors = {};
  const parent = form.parent === '' ? null : form.parent;
  if (form.name === '') errors.name = { key: 'cat.err.nameRequired' };
  else if (
    list.some((c) => c.status === 'active' && c.id !== editing?.id && c.parent === parent && same(c.name, form.name))
  ) {
    errors.name = { key: 'cat.err.nameTaken', vars: { name: form.name } };
  }
  if (parent !== null) {
    const p = list.find((c) => c.id === parent && c.status === 'active');
    if (!p || p.parent !== null) errors.parent = { key: 'cat.err.parentNotGroup' };
    else if (editing && subsOf(list, editing.id).length > 0) errors.parent = { key: 'cat.err.groupHasSubs' };
    else if (p.id === editing?.id) errors.parent = { key: 'cat.err.parentNotGroup' };
  }
  return errors;
}

// categoryOf turns the saved form into the category's fields.
export function categoryOf(form: CatForm): Pick<Category, 'name' | 'parent' | 'note' | 'rx'> {
  return { name: form.name, parent: form.parent === '' ? null : form.parent, note: form.note, rx: form.rx };
}

// nextId is the id given to a new category.
export function nextId(list: readonly Pick<Category, 'id'>[]): string {
  const numbers = list.map((c) => Number(/^K-(\d+)$/.exec(c.id)?.[1] ?? 0));
  return `K-${String(Math.max(0, ...numbers) + 1).padStart(3, '0')}`;
}
