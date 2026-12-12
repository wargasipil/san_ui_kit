import { confirm } from '../ConfirmDialog';
import type { Texts } from '../../i18n/context';
import type { AccountTextName } from './types';

// The logic shared by the account parts.

// confirmSignOut asks before signing out and runs onSignOut on yes.
export async function confirmSignOut(texts: Texts<AccountTextName>, onSignOut: () => unknown) {
  const ok = await confirm({
    title: texts.text('signOutTitle'),
    description: texts.text('signOutMessage'),
    confirmLabel: texts.text('signOut'),
    destructive: true,
  });
  if (ok) await onSignOut();
}

// langCode is the short code a language shows as ("ID", "EN").
export function langCode(lang: string): string {
  return lang.toUpperCase();
}
