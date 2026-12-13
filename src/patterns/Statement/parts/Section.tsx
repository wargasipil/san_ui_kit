import type { ReactNode } from 'react';
import { LevelContext, useLevel } from '../context';
import { AmountRow } from './AmountRow';

export interface StatementSectionProps {
  // label is the section's uppercase heading ("ASET", "LIABILITAS DAN EKUITAS").
  label: ReactNode;
  // children are its groups and its total.
  children?: ReactNode;
}

// Section is an uppercase heading that does not fold: the balance sheet's
// two halves (rule 3). Its groups sit flush left under it.
export function StatementSection({ label, children }: StatementSectionProps) {
  const { level } = useLevel();
  return (
    <>
      <AmountRow kind="section" label={label} depth={level} testId="statement-section" />
      <LevelContext.Provider value={{ level, inGroup: false }}>{children}</LevelContext.Provider>
    </>
  );
}
