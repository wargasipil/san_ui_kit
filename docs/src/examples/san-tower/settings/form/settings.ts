import type { SettingsKey } from './messages';

// The settings as the form edits them, their saved state and the checks.
// Plain logic, no React: an app tests it without a browser.

export interface Settings {
  towerName: string;
  remoteUrl: string;
  browser: 'base' | 'work';
  chat: string;
  notifyOn: 'failures' | 'all';
  summary: boolean;
  summaryTime: string | null;
  postLimit: string;
}

export type Field = keyof Settings;
export type Errors = Partial<Record<Field, SettingsKey>>;

// FormPart is what each group of fields gets from the page.
export interface FormPart {
  values: Settings;
  errors: Errors;
  set<K extends Field>(field: K, value: Settings[K]): void;
}

// saved stands for what the server returned when the page opened.
export const saved: Settings = {
  towerName: 'Home tower',
  remoteUrl: 'http://127.0.0.1:7478',
  browser: 'base',
  chat: '@my_team',
  notifyOn: 'failures',
  summary: true,
  summaryTime: '20:00',
  postLimit: '1',
};

// validate gives the message key of each field that is not right yet.
export function validate(s: Settings): Errors {
  const errors: Errors = {};
  const name = s.towerName.trim();
  if (name === '') errors.towerName = 'settings.err.required';
  else if (name.length > 40) errors.towerName = 'settings.err.tooLong';
  const local = /^http:\/\/(127\.0\.0\.1|localhost):\d{2,5}\/?$/;
  if (!local.test(s.remoteUrl.trim())) errors.remoteUrl = 'settings.err.localUrl';
  if (!/^(@\w{4,}|-?\d{5,})$/.test(s.chat.trim())) errors.chat = 'settings.err.chat';
  if (s.summary && !s.summaryTime) errors.summaryTime = 'settings.err.time';
  if (!/^[1-5]$/.test(s.postLimit.trim())) errors.postLimit = 'settings.err.limit';
  return errors;
}

// changed says whether the form differs from what was saved.
export function changed(a: Settings, b: Settings): boolean {
  return (Object.keys(a) as Field[]).some((k) => a[k] !== b[k]);
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// saveSettings stands for the app's save request.
export async function saveSettings(s: Settings): Promise<Settings> {
  await wait(900);
  return s;
}
