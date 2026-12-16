import { defineMessages } from '@wargasipil/san-ui-kit';
import { sellEn } from '../../shared/selling/textsEn';
import { sellId } from '../../shared/selling/textsId';
import { ordEn } from './textsEn';
import { ordId } from './textsId';

// The texts of the Orders example: its own (textsEn.ts, textsId.ts) and the
// cashier's, which this example opens for "Open cashier" and "Copy to
// cashier". Medicine and customer names are the shop's data.
export const messages = defineMessages(
  {
    ...sellEn,
    ...ordEn,
    'ord.example': 'Orders example',
  },
  {
    ...sellId,
    ...ordId,
    'ord.example': 'Contoh Pesanan',
  },
);

export type OrdersKey = keyof typeof messages.en;
