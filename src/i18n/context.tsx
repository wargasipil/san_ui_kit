import { createContext, useContext, useMemo } from 'react';
import { type Dictionaries, type KitKey, kitDictionaries, type Lang, plural, translate, type Vars } from './translate';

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
