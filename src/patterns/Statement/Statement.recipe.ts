import { defineSlotRecipe, type SystemStyleObject } from '@chakra-ui/react';
import { headerStyles } from './styles/header';
import { phoneStyles } from './styles/phone';
import { printStyles } from './styles/print';
import { type StatementStyleSlot, statementStyles } from './styles/statement';

// The looks of Statement, registered in the kit's system as `sanStatement`
// (the statement on screen), `sanStatementPrint` (the paper copy) and
// `sanStatementHeader` (the page's header). Guidelines section 5, "Financial
// statements": the table from the md breakpoint on and on paper
// (styles/statement.ts, rule 1), one column on phones (styles/phone.ts,
// rule 7).

const slots = Object.keys(statementStyles) as StatementStyleSlot[];

// The statement on screen: each slot's table looks plus its phone looks.
export const statementRecipe = defineSlotRecipe({
  className: 'san-statement',
  slots,
  base: Object.fromEntries(
    slots.map((slot) => [slot, { ...statementStyles[slot], ...phoneStyles[slot] } as SystemStyleObject]),
  ) as Record<StatementStyleSlot, SystemStyleObject>,
});

// The paper copy (Statement.Print): see styles/print.ts.
export const statementPrintRecipe = defineSlotRecipe({
  className: 'san-statement-print',
  slots: [
    'sheet',
    'letterhead',
    'company',
    'address',
    'statement',
    'signatures',
    'signature',
    'signSpace',
    'signName',
    'footer',
  ],
  base: printStyles,
});

// The page's header (StatementHeader): see styles/header.ts.
export const statementHeaderRecipe = defineSlotRecipe({
  className: 'san-statement-header',
  slots: [
    'root',
    'text',
    'title',
    'description',
    'controls',
    'period',
    'picker',
    'compare',
    'final',
    'phoneTitle',
    'phoneRow',
    'periodButton',
    'phoneCompare',
    'sheetKinds',
  ],
  base: headerStyles,
});
