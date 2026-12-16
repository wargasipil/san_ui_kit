import { defineMessages } from '@wargasipil/san-ui-kit';
import { sellEn } from '../../shared/selling/textsEn';
import { sellId } from '../../shared/selling/textsId';
import { rxEn } from './textsEn';
import { rxId } from './textsId';

// The texts of the Prescriptions example: its own (textsEn.ts, textsId.ts)
// and the cashier's, which "Fill" opens. Names, doctors and dosages are the
// shop's data and stay as typed.
export const messages = defineMessages(
  {
    ...sellEn,
    ...rxEn,
    'rx.example': 'Prescriptions example',
  },
  {
    ...sellId,
    ...rxId,
    'rx.example': 'Contoh Resep',
  },
);

export type RxPageKey = keyof typeof messages.en;
