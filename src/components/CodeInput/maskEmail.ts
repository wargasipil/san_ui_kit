// maskEmail hides most of an email's name, to say where a code went without
// showing the whole address: "san@getresolved.id" -> "s•••@getresolved.id".
// The domain stays readable so the user knows which mailbox to open. A text
// without "@" is returned as it is.
export function maskEmail(email: string, dot = '•'): string {
  const at = email.lastIndexOf('@');
  if (at < 1) return email;
  const name = email.slice(0, at);
  const keep = name.length > 4 ? 2 : 1;
  return `${name.slice(0, keep)}${dot.repeat(3)}${email.slice(at)}`;
}
