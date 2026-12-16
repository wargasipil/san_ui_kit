import { defineMessages } from '@wargasipil/san-ui-kit';
import { stkEn } from './textsEn';
import { stkId } from './textsId';

// The texts of the stock example (Batches, Stock counts, Stock movements):
// English in textsEn.ts, Indonesian in textsId.ts. Medicine, warehouse and
// people's names are the shop's data and stay as typed.
export const messages = defineMessages(
  {
    ...stkEn,
    'stk.example': 'Stock example',
  },
  {
    ...stkId,
    'stk.example': 'Contoh stok',
  },
);

export type StkKey = keyof typeof messages.en;
