import { defineMessages } from '@wargasipil/san-ui-kit';
import { sellEn } from '../../shared/selling/textsEn';
import { sellId } from '../../shared/selling/textsId';

// The texts of the Cashier example: the cashier's own (shared with the
// Orders and Prescriptions examples, which open the same cashier) and the
// few of this page. Medicine and customer names are the shop's data and stay
// as typed.
export const messages = defineMessages(
  {
    ...sellEn,
    'pos.left': 'In an app, Leave cashier goes back to the page you came from',
    'pos.leftHint': 'Here you can open the Orders example.',
    'pos.open': 'Open Orders',
  },
  {
    ...sellId,
    'pos.left': 'Di aplikasi, Keluar kasir kembali ke halaman sebelumnya',
    'pos.leftHint': 'Di sini Anda bisa membuka contoh Pesanan.',
    'pos.open': 'Buka Pesanan',
  },
);

export type PosKey = keyof typeof messages.en;
