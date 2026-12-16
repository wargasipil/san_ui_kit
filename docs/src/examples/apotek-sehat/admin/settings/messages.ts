import { defineMessages } from '@wargasipil/san-ui-kit';
import { ssetEn } from './textsEn';
import { ssetId } from './textsId';

// The texts of the Shop settings example (textsEn.ts, textsId.ts). Branch,
// unit and backup names are the shop's data and stay as typed.
export const messages = defineMessages({ ...ssetEn }, { ...ssetId });

export type SsetPageKey = keyof typeof messages.en;
