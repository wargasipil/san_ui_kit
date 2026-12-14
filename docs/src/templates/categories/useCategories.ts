import { useState } from 'react';
import { type Category, type Medicine, startCategories, startMedicines, today } from './data';
import { type CatForm, categoryOf, nextId } from './form';

// The example's categories and medicines, kept in memory. An app sends each
// change to its server; the short wait stands for that request, so Save
// shows its spinner and locks the form.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// signedIn is the person the example runs as (the account in the shell).
export const signedIn = 'Rina';

export function useCategories() {
  const [list, setList] = useState<Category[]>(startCategories);
  const [medicines] = useState<readonly Medicine[]>(startMedicines);

  const add = async (form: CatForm): Promise<Category> => {
    await wait(700);
    const made: Category = { ...categoryOf(form), id: nextId(list), status: 'active', added: today, addedBy: signedIn };
    setList((all) => [...all, made]);
    return made;
  };

  const update = async (id: string, form: CatForm): Promise<Category> => {
    await wait(700);
    const old = list.find((c) => c.id === id);
    if (!old) throw new Error(`no category ${id}`);
    const changed = { ...old, ...categoryOf(form) };
    setList((all) => all.map((c) => (c.id === id ? changed : c)));
    return changed;
  };

  const archive = async (id: string) => {
    await wait(500);
    setList((all) => all.map((c) => (c.id === id ? { ...c, status: 'archived' } : c)));
  };

  // today is the example's clock; an app uses the real one.
  return { today, list, medicines, add, update, archive };
}

export type CategoryStore = ReturnType<typeof useCategories>;
