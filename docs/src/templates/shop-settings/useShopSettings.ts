import { countChanges } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { type Backup, type Branch, now, startBackups, startBranches } from './data';
import { addBranch, makeBackup, type NewBranch } from './records';
import {
  checkSettings,
  cleanSettings,
  type SettingErrors,
  type SettingKey,
  type ShopSettings,
  startSettings,
} from './settings';

// useShopSettings keeps the example's data in memory: the settings as saved
// and as edited (saving is per page: Save stores every change at once), the
// errors Save found, and the branches and backups, which change at once
// through their own buttons and dialogs. An app loads and saves them through
// its API.
export function useShopSettings() {
  const [saved, setSaved] = useState(startSettings);
  const [values, setValues] = useState(startSettings);
  const [errors, setErrors] = useState<SettingErrors>({});
  const [branches, setBranches] = useState<Branch[]>(startBranches);
  const [backups, setBackups] = useState<Backup[]>(startBackups);

  const set = <K extends SettingKey>(key: K, value: ShopSettings[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    // A field's error goes once it is edited; Save checks again.
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  };

  const discard = () => {
    setValues(saved);
    setErrors({});
  };

  // save stores the edited settings; false when a check failed (the errors
  // then show next to their fields and nothing is stored).
  const save = async (): Promise<boolean> => {
    const found = checkSettings(values, saved);
    setErrors(found);
    if (Object.values(found).some(Boolean)) return false;
    // A short wait stands in for the request.
    await new Promise((r) => setTimeout(r, 400));
    const clean = cleanSettings(values);
    setSaved(clean);
    setValues(clean);
    return true;
  };

  return {
    saved,
    values,
    errors,
    changes: countChanges(values, saved),
    set,
    discard,
    save,
    branches,
    addBranch: (form: NewBranch) => setBranches((list) => addBranch(list, form)),
    backups,
    // backUp makes a manual backup now, as the signed-in user.
    backUp: async (by: string) => {
      await new Promise((r) => setTimeout(r, 600));
      const made = makeBackup(backups, now, by);
      setBackups((list) => [made, ...list]);
      return made;
    },
  };
}

export type ShopSettingsStore = ReturnType<typeof useShopSettings>;
