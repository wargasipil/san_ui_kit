import { BanknoteIcon, LandmarkIcon, type LucideIcon, SmartphoneIcon } from 'lucide-react';
import type { AccountType } from './data';

// The icon of each account type: a banknote for cash, a bank for a bank
// account, a phone for a digital wallet.
export const typeIcon: Record<AccountType, LucideIcon> = { cash: BanknoteIcon, bank: LandmarkIcon, wallet: SmartphoneIcon };
