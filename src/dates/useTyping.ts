import { useState } from 'react';
import type { DateProblem, Parsed } from './parse';

// useTyping runs the typing side of a picker field (guidelines, section 6,
// "Dates and times", rule 6). The field shows the formatted value until the
// user types; while typing, `result` is the parsed value or the problem, for
// the line under the field. Enter (or leaving the field) uses a good value;
// empty text clears the value; a problem stays on the field. Escape goes
// back to the value.

export type TypingResult<T> =
  | { kind: 'value'; value: T; thisYear: boolean }
  | { kind: 'problem'; problem: DateProblem }
  | null;

export interface TypingOptions<T> {
  // display is how the field shows the current value ('' when there is none).
  display: string;
  parse(text: string): Parsed<T> | null;
  // check refuses a readable value (a blocked day, out of range).
  check?(value: T): DateProblem | null;
  onCommit(value: T | null): void;
}

export interface Typing<T> {
  text: string;
  editing: boolean;
  result: TypingResult<T>;
  onTextChange(text: string): void;
  // commit uses the typed value; false when there is a problem to show.
  commit(): boolean;
  reset(): void;
}

export function useTyping<T>({ display, parse, check, onCommit }: TypingOptions<T>): Typing<T> {
  const [typed, setTyped] = useState<string | null>(null);
  const editing = typed !== null && typed !== display;
  const text = typed ?? display;

  let result: TypingResult<T> = null;
  if (editing) {
    const parsed = parse(text);
    if (parsed && !parsed.ok) result = { kind: 'problem', problem: parsed.problem };
    else if (parsed?.ok) {
      const problem = check?.(parsed.value) ?? null;
      result = problem
        ? { kind: 'problem', problem }
        : { kind: 'value', value: parsed.value, thisYear: parsed.thisYear };
    }
  }

  const commit = () => {
    if (!editing) {
      setTyped(null);
      return true;
    }
    if (!text.trim()) {
      onCommit(null);
      setTyped(null);
      return true;
    }
    if (result?.kind !== 'value') return false;
    onCommit(result.value);
    setTyped(null);
    return true;
  };

  return {
    text,
    editing,
    result,
    onTextChange: setTyped,
    commit,
    reset: () => setTyped(null),
  };
}
