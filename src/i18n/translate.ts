import { en, type KitKey } from './en';
import { id } from './id';

// Translation without React: the dictionaries, defineMessages for apps and
// translate. The React provider and useT are in context.tsx.

export type Lang = 'en' | 'id';
export const langs: readonly Lang[] = ['en', 'id'];

export type Vars = Record<string, string | number | bigint>;
export type Messages = Readonly<Record<string, string>>;
export type Dictionaries = Readonly<Record<Lang, Messages>>;

export const kitMessages = { en, id } as const;

// defineMessages pairs an app's English and Indonesian texts; tsc fails when
// id misses a key of en or has an extra one.
export function defineMessages<const E extends Record<string, string>>(
  enTexts: E,
  idTexts: { [K in keyof E]: string },
): { en: E; id: { [K in keyof E]: string } } {
  return { en: enTexts, id: idTexts };
}

// mergeMessages lays app texts over the kit's (an app may also reword a kit text).
export function mergeMessages(...layers: (Partial<Record<Lang, Messages>> | undefined)[]): Dictionaries {
  const out: Record<Lang, Record<string, string>> = { en: {}, id: {} };
  for (const layer of layers) {
    if (!layer) continue;
    for (const lang of langs) Object.assign(out[lang], layer[lang]);
  }
  return out;
}

export const kitDictionaries: Dictionaries = mergeMessages(kitMessages);

export function isLang(v: unknown): v is Lang {
  return v === 'en' || v === 'id';
}

// fill replaces {name} placeholders; unknown names stay as written.
export function fill(text: string, vars?: Vars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}

// translate gives the text of key in lang, falling back to English, then the key itself.
export function translate(dicts: Dictionaries, lang: Lang, key: string, vars?: Vars): string {
  return fill(dicts[lang][key] ?? dicts.en[key] ?? key, vars);
}

// plural picks key_one for a count of 1 when the dictionary has it, and fills {n}.
export function plural(dicts: Dictionaries, lang: Lang, key: string, n: number | bigint, vars?: Vars): string {
  const one = `${key}_one`;
  const k = Number(n) === 1 && (one in dicts[lang] || one in dicts.en) ? one : key;
  return translate(dicts, lang, k, { ...vars, n });
}

export type { KitKey };
