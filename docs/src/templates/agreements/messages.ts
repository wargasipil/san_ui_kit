import { defineMessages } from '@wargasipil/san-ui-kit';
import { agrEn } from './textsEn';
import { agrId } from './textsId';

// The texts of the Price agreements example (textsEn.ts, textsId.ts).
// Supplier and medicine names are the shop's data and stay as typed.
export const messages = defineMessages({ ...agrEn }, { ...agrId });

export type AgrPageKey = keyof typeof messages.en;
