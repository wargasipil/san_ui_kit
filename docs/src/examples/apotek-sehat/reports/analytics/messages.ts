import { defineMessages } from '@wargasipil/san-ui-kit';
import { anaEn } from './textsEn';
import { anaId } from './textsId';

// The texts of the Analytics example: English in textsEn.ts, Indonesian in
// textsId.ts. Medicine and people's names are the shop's data and stay as typed.
export const messages = defineMessages(
  {
    ...anaEn,
    'ana.example': 'Analytics example',
  },
  {
    ...anaId,
    'ana.example': 'Contoh analitik',
  },
);

export type AnaKey = keyof typeof messages.en;
