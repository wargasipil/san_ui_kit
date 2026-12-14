// Type-to-confirm: a dangerous action (restore a backup over all the data,
// delete a whole shop) asks the user to type a word, usually the thing's
// name, before the confirm button works. Plain logic, tested in Node.

// typedMatches is true when `typed` is exactly `expected`, ignoring spaces
// around either; case counts ("apotek sehat" does not match "Apotek Sehat").
// An empty `expected` never matches, so a missing name cannot unlock it.
export function typedMatches(typed: string, expected: string): boolean {
  const want = expected.trim();
  return want !== '' && typed.trim() === want;
}

// splitAround cuts a text with one {text} placeholder into what comes before
// and after it, so the dialog can show the word to type in bold
// ("Type {text} to continue" -> ["Type ", " to continue"]). Without the
// placeholder the whole text comes first.
export function splitAround(template: string, marker = '{text}'): [string, string] {
  const at = template.indexOf(marker);
  if (at < 0) return [template, ''];
  return [template.slice(0, at), template.slice(at + marker.length)];
}
