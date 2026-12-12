// Password strength and rules, without React (PasswordInput shows them).
//
// The strength is a hint, not a gate: the app's rules (and its server)
// decide what is accepted. It counts what makes a password hard to guess:
// length (8+, 12+), a digit, lower and upper case together, and a symbol.
// A password shorter than 8 characters is weak whatever it holds.

export type PasswordStrengthLevel = 'empty' | 'weak' | 'fair' | 'strong' | 'veryStrong';

export interface PasswordStrength {
  // score is 0 (empty) to 4 (very strong): the number of filled segments.
  score: 0 | 1 | 2 | 3 | 4;
  level: PasswordStrengthLevel;
}

const levels: readonly PasswordStrengthLevel[] = ['empty', 'weak', 'fair', 'strong', 'veryStrong'];

export function passwordStrength(password: string): PasswordStrength {
  if (password === '') return { score: 0, level: 'empty' };
  const points = [
    password.length >= 8,
    password.length >= 12,
    /\d/.test(password),
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  const score = (password.length < 8 ? 1 : Math.min(4, Math.max(1, points))) as PasswordStrength['score'];
  return { score, level: levels[score] };
}

// PasswordRule is one line of the rule checklist. `label` is shown as
// written; without it, the kit's text of a default rule id is used
// ('length', 'number', 'capital').
export interface PasswordRule {
  id: string;
  label?: string;
  test(password: string): boolean;
}

// MIN_PASSWORD_LENGTH is the length of the default 'length' rule.
export const MIN_PASSWORD_LENGTH = 8;

// defaultPasswordRules: at least 8 characters, a number, a capital letter.
export const defaultPasswordRules: readonly PasswordRule[] = [
  { id: 'length', test: (p) => p.length >= MIN_PASSWORD_LENGTH },
  { id: 'number', test: (p) => /\d/.test(p) },
  { id: 'capital', test: (p) => /[A-Z]/.test(p) },
];

export interface PasswordRuleResult {
  rule: PasswordRule;
  passed: boolean;
}

// checkPasswordRules tests a password against each rule, in order.
export function checkPasswordRules(password: string, rules: readonly PasswordRule[] = defaultPasswordRules): PasswordRuleResult[] {
  return rules.map((rule) => ({ rule, passed: rule.test(password) }));
}

// passesPasswordRules says whether a password meets every rule.
export function passesPasswordRules(password: string, rules: readonly PasswordRule[] = defaultPasswordRules): boolean {
  return rules.every((rule) => rule.test(password));
}
