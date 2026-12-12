import { type I18n, type KitKey, kitMessages, useT, type Vars } from '@wargasipil/san-ui-kit';
import { isValidElement, useMemo } from 'react';
import { type StoryKey, storyMessages } from './storyMessages';

// Helpers for the stories' demo texts (fixtures/storyMessages.ts).

export type StoryT = I18n<StoryKey>['t'];
export type TextKey = StoryKey | KitKey;

// Tx is one demo text in the current language. Use it where a hook cannot run:
// story args given as JSX, decorators, fixture data.
export function Tx({ k, vars }: { k: TextKey; vars?: Vars }) {
  const { t } = useT<StoryKey>();
  return <>{t(k, vars)}</>;
}

// The key of every English text: the stories' own first, then the kit's.
const byEnglish = new Map<string, TextKey>();
for (const [key, text] of Object.entries(storyMessages.en)) byEnglish.set(text, key as StoryKey);
for (const [key, text] of Object.entries(kitMessages.en)) if (!byEnglish.has(text)) byEnglish.set(text, key as KitKey);

function isPlain(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !isValidElement(v) && Object.getPrototypeOf(v) === Object.prototype;
}

// useStoryText gives text(), which turns an English demo text into the current
// language when a dictionary has it (anything else stays as given), and
// error(), which does the same for an error's message and keeps its code.
// Story args stay plain English this way, so the Controls panel can edit them.
export function useStoryText() {
  const { t, lang } = useT<StoryKey>();
  return useMemo(() => {
    const text = (s: string) => {
      const key = byEnglish.get(s);
      return key ? t(key) : s;
    };
    const error = (e: unknown) => (e instanceof Error ? Object.assign(new Error(text(e.message)), e) : e);
    // value translates strings, and the strings inside plain objects and
    // arrays up to three levels down (args.translations.label, args.presets[0].label).
    const value = (v: unknown, depth: number): unknown => {
      if (typeof v === 'string') return text(v);
      if (depth === 0) return v;
      if (Array.isArray(v)) return v.map((x) => value(x, depth - 1));
      if (isPlain(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, value(x, depth - 1)]));
      return v;
    };
    return { t, lang, text, error, value: <V,>(v: V) => value(v, 3) as V };
  }, [t, lang]);
}

// useStoryArgs is a story's args with their English demo texts translated.
export function useStoryArgs<A extends object>(args: A): A {
  const { value } = useStoryText();
  return useMemo(() => value(args), [value, args]);
}
