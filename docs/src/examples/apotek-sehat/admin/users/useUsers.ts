import { useState } from 'react';
import { type Activity, startActivity } from './activity';
import { now, type Session, startSessions, startUsers, today, type User, type UserStatus } from './data';
import { nextId, type UserForm, userOf } from './form';

// The example's staff accounts, their devices and actions, kept in memory.
// An app sends each change to its server; the short wait stands for that
// request, so Save and the confirm buttons show their spinner.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// signedIn is the person the example runs as (the account in the shell).
export const signedIn = 'Rina';

export function useUsers() {
  const [list, setList] = useState<User[]>(startUsers);
  const [sessions, setSessions] = useState<Session[]>(startSessions);
  const [activity] = useState<readonly Activity[]>(startActivity);

  const add = async (form: UserForm): Promise<User> => {
    await wait(700);
    const made: User = {
      ...userOf(form),
      id: nextId(list),
      status: 'active',
      online: false,
      lastSignIn: null,
      // An invited person sets the password from the email link.
      passwordChanged: form.invite ? null : today,
      added: today,
      addedBy: signedIn,
    };
    setList((all) => [...all, made]);
    return made;
  };

  const update = async (id: string, form: UserForm): Promise<User> => {
    await wait(700);
    const old = list.find((u) => u.id === id);
    if (!old) throw new Error(`no user ${id}`);
    const changed = { ...old, ...userOf(form, old) };
    setList((all) => all.map((u) => (u.id === id ? changed : u)));
    return changed;
  };

  // setStatus deactivates or activates an account; a deactivated one is
  // signed out of every device at once.
  const setStatus = async (id: string, status: UserStatus) => {
    await wait(500);
    setList((all) => all.map((u) => (u.id === id ? { ...u, status, online: status === 'active' && u.online } : u)));
    if (status === 'inactive') setSessions((all) => all.filter((s) => s.user !== id));
  };

  // signOut ends sessions; the device this page runs on is never among them.
  const signOut = async (ids: readonly string[]) => {
    await wait(500);
    setSessions((all) => all.filter((s) => s.current || !ids.includes(s.id)));
  };

  // resetPassword stands for the request that emails a reset link.
  const resetPassword = async () => {
    await wait(600);
  };

  // today / now are the example's clock; an app uses the real one.
  return { today, now, list, sessions, activity, add, update, setStatus, signOut, resetPassword };
}

export type UserStore = ReturnType<typeof useUsers>;
