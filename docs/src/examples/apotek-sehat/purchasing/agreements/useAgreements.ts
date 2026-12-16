import { addDays } from '@wargasipil/san-ui-kit';
import { useCallback, useState } from 'react';
import { type Agreement, startAgreements, today } from '../../shared/buying/data';
import { type AgrForm, applyForm } from './form';

// The example's price agreements, kept in memory. An app sends each change to
// its server; the short wait stands for that request.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function useAgreements() {
  const [list, setList] = useState<Agreement[]>(startAgreements);
  const byId = useCallback((id: string | null) => list.find((a) => a.id === id), [list]);

  // save stores a checked form (new lines added, edited ones changed) and
  // returns the ids it saved.
  const save = async (f: AgrForm): Promise<string[]> => {
    await wait(600);
    const done = applyForm(list, f, Math.max(0, ...list.map((a) => Number(a.id.slice(2)))) + 1);
    setList(done.list);
    return done.ids;
  };

  // end stops an agreement in force: it ended yesterday, so today's price is free again.
  const end = async (id: string) => {
    await wait(500);
    setList((all) => all.map((a) => (a.id === id ? { ...a, to: addDays(today, -1) } : a)));
  };

  const remove = async (id: string) => {
    await wait(500);
    setList((all) => all.filter((a) => a.id !== id));
  };

  return { list, byId, save, end, remove };
}

export type AgrStore = ReturnType<typeof useAgreements>;
