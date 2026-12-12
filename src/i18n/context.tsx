import { createContext, useContext, useMemo } from 'react';
import {
  type Dictionaries,
  fill,
  type KitKey,
  kitDictionaries,
  type Lang,
  plural,
  translate,
  type Vars,
} from './translate';

export interface I18n<K extends string = never> {
  lang: Lang;
  setLang(lang: Lang): void;
  // t is the text of key with {name} placeholders filled.
  t(key: KitKey | K, vars?: Vars): string;
  // n picks key_one for a count of 1 when it exists, and fills {n}.
  n(key: KitKey | K, n: number | bigint, vars?: Vars): string;
}

export interface I18nState {
  lang: Lang;
  setLang(lang: Lang): void;
  dicts: Dictionaries;
}

const fallback: I18nState = { lang: 'en', setLang: () => {}, dicts: kitDictionaries };

export const I18nContext = createContext<I18nState>(fallback);

// useT gives the translate functions of the current language. Pass your own
// key type to get your app's keys checked: useT<keyof typeof appMessages.en>().
// Outside SanProvider it works in English with the kit's texts.
export function useT<K extends string = never>(): I18n<K> {
  const { lang, setLang, dicts } = useContext(I18nContext);
  return useMemo(
    () => ({
      lang,
      setLang,
      t: (key, vars) => translate(dicts, lang, key, vars),
      n: (key, n, vars) => plural(dicts, lang, key, n, vars),
    }),
    [lang, setLang, dicts],
  );
}

// Translations<N> is the `translations` prop of a kit component: a text per
// name, replacing the kit's translated default. {name} placeholders work as
// in the dictionaries.
export type Translations<N extends string> = Partial<Record<N, string>>;

export interface Texts<N extends string> {
  lang: Lang;
  // text is the override for name when given, else the kit's text of its key.
  text(name: N, vars?: Vars): string;
  // count does the same with a count: the kit's text picks key_one for 1.
  count(name: N, n: number | bigint, vars?: Vars): string;
}

// useTexts gives a component its visible texts. keys maps each text name to
// its kit key (the component's `<name>Texts` map); overrides is the
// component's `translations` prop.
export function useTexts<N extends string>(keys: Readonly<Record<N, KitKey>>, overrides?: Translations<N>): Texts<N> {
  const { lang, dicts } = useContext(I18nContext);
  return useMemo(
    () => ({
      lang,
      text: (name, vars) => {
        const own = overrides?.[name];
        return own != null ? fill(own, vars) : translate(dicts, lang, keys[name], vars);
      },
      count: (name, n, vars) => {
        const own = overrides?.[name];
        return own != null ? fill(own, { ...vars, n }) : plural(dicts, lang, keys[name], n, vars);
      },
    }),
    [lang, dicts, keys, overrides],
  );
}
