// fillParts fills {name} placeholders of a translated text with values that
// may be React nodes (a link inside a sentence), keeping the word order of
// each language: "I agree to the {terms} and {privacy}". It returns the
// pieces in order; unknown placeholders stay as written.
export function fillParts<T>(text: string, values: Readonly<Record<string, T>>): (string | T)[] {
  const out: (string | T)[] = [];
  let last = 0;
  for (const m of text.matchAll(/\{(\w+)\}/g)) {
    const name = m[1];
    if (!(name in values)) continue;
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    out.push(values[name]);
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
