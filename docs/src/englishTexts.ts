// englishTexts lists the texts a docs example writes out in English instead of
// taking them from messages (t('demo.x')): JSX text, text props (label, header,
// title, ...) and notify() titles. The site test runs it over every example,
// so the Indonesian docs show no English next to the kit's own Indonesian.
// Message keys ('demo.table.name') and texts without a letter are not counted.

const textProps = ['label', 'header', 'title', 'description', 'placeholder', 'subtitle', 'helperText', 'errorText'];

const isKey = (s: string) => /^[\w-]+(\.[\w-]+)+$/.test(s);
const hasWord = (s: string) => /[A-Za-z]{2,}/.test(s);

// Texts that read the same in both languages: names, size names, code.
export const sameInBoth = new Set(['San Tower', 'Santoso Heri · admin', 'ID', 'sm', 'md', 'lg', 'npm run docs:dev']);

export function englishTexts(src: string): string[] {
  return allTexts(src).filter((t) => !sameInBoth.has(t));
}

function allTexts(src: string): string[] {
  const found: string[] = [];
  // JSX text: between a tag's closing '>' and the next '<', with no code in it.
  for (const m of src.matchAll(/>\s*([A-Za-z][^<>{}();=]*?)\s*</g)) {
    const text = m[1].trim();
    if (hasWord(text)) found.push(text);
  }
  // Text props, written as JSX attributes or object fields.
  const props = new RegExp(`\\b(?:${textProps.join('|')})\\s*[:=]\\s*(['"])([^'"\\n]*)\\1`, 'g');
  for (const m of src.matchAll(props)) {
    const text = m[2];
    if (hasWord(text) && !isKey(text)) found.push(text);
  }
  // notify('Saved') and notify.x('Saved'): the toast title written out.
  for (const m of src.matchAll(/\bnotify(?:\.\w+)?\(\s*'([^'\n]*)'/g)) {
    if (hasWord(m[1]) && !isKey(m[1])) found.push(m[0]);
  }
  return found;
}
