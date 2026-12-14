import { defineMessages } from '@wargasipil/san-ui-kit';
import { poFormEn, poFormId } from './formTexts';
import { poEn } from './textsEn';
import { poId } from './textsId';

// The texts of the Purchase orders example, in English and Indonesian: the
// list and the PO's page (textsEn.ts, textsId.ts), the Create PO page and
// the dialogs (formTexts.ts). Supplier, medicine, warehouse and account
// names are the shop's data and stay as typed.
export const messages = defineMessages(
  {
    ...poEn,
    ...poFormEn,
  },
  {
    ...poId,
    ...poFormId,
  },
);

export type PoKey = keyof typeof messages.en;
