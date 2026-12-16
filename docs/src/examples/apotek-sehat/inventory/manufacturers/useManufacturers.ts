import { todayOf } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { type Manufacturer, type MfStatus, startManufacturers } from './data';
import { type MfForm, nextCode } from './form';

// The example's manufacturers, kept in memory. An app sends each change to
// its server; the short wait stands for that request, so Save shows its
// spinner and locks the form.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// signedIn is the person the example runs as (the account in the shell).
export const signedIn = 'Rina';

export function useManufacturers() {
  const [list, setList] = useState<Manufacturer[]>(startManufacturers);

  // add saves a new manufacturer; an empty code gets the next PAB number.
  const add = async (form: MfForm): Promise<Manufacturer> => {
    await wait(700);
    const made: Manufacturer = {
      ...form,
      code: form.code === '' ? nextCode(list) : form.code.toUpperCase(),
      status: 'active',
      added: todayOf(),
      addedBy: signedIn,
      medicineCount: 0,
    };
    setList((all) => [...all, made]);
    return made;
  };

  // update saves an edit; the code may change, so it returns the new one.
  const update = async (code: string, form: MfForm): Promise<Manufacturer> => {
    await wait(700);
    const old = list.find((m) => m.code === code);
    if (!old) throw new Error(`no manufacturer ${code}`);
    const changed = { ...old, ...form, code: form.code === '' ? old.code : form.code.toUpperCase() };
    setList((all) => all.map((m) => (m.code === code ? changed : m)));
    return changed;
  };

  const setStatus = async (codes: readonly string[], status: MfStatus) => {
    await wait(500);
    setList((all) => all.map((m) => (codes.includes(m.code) ? { ...m, status } : m)));
  };

  return { list, add, update, setStatus };
}

export type ManufacturerStore = ReturnType<typeof useManufacturers>;
