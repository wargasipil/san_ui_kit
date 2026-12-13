import type { SystemStyleObject } from '@chakra-ui/react';
import { createContext, useContext } from 'react';
import type { Texts } from '../../i18n/context';
import type { StatementColumn } from './model';
import type { StatementTextName } from './texts';

// The state the Statement parts share, kept by Statement.Root, and the
// indent level that Statement.Group passes to the rows inside it.

export type StatementSlot =
  | 'root'
  | 'heading'
  | 'company'
  | 'title'
  | 'period'
  | 'scroll'
  | 'table'
  | 'headCell'
  | 'row'
  | 'labelCell'
  | 'amountCell'
  | 'compareLabel'
  | 'amountButton'
  | 'changeCell'
  | 'groupButton'
  | 'check';

// StatementOpenDetails says which amount was pressed (Statement.Line's
// onOpen): the line's label, the column and its index.
export interface StatementOpenDetails {
  label: string;
  column: StatementColumn;
  index: number;
}

export interface StatementState {
  texts: Texts<StatementTextName>;
  columns: readonly StatementColumn[];
  // change: the table has the change column (first column against the second).
  change: boolean;
  styles: Record<StatementSlot, SystemStyleObject>;
  // folded holds the ids of the folded groups; toggle folds or opens one.
  folded: ReadonlySet<string>;
  toggle(id: string): void;
  // still: the statement is a still copy (Statement.Print): no fold buttons,
  // no amount links, and never the phone layout.
  still: boolean;
}

export const StatementContext = createContext<StatementState | null>(null);

// StillContext is true inside Statement.Print: the statements in it draw as
// a still copy, as on paper.
export const StillContext = createContext(false);

export function useStatement(): StatementState {
  const ctx = useContext(StatementContext);
  if (!ctx) throw new Error('Statement parts must be inside <Statement.Root>');
  return ctx;
}

// Level is where rows sit: a group's heading at `level`, its accounts one
// step in, its subtotals at `level`. At the top (`inGroup` false) groups and
// subtotals sit flush left and accounts one step in.
export interface Level {
  level: number;
  inGroup: boolean;
}

export const LevelContext = createContext<Level>({ level: 0, inGroup: false });
export const useLevel = () => useContext(LevelContext);

// indentStyle indents a label cell by `depth` steps of 1rem.
export const indentStyle = (depth: number) => ({ '--san-statement-depth': depth }) as Record<string, number>;
