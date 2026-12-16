import { textMatch } from '@wargasipil/san-ui-kit';
import {
  type Agreement,
  agreementStatus,
  type AgreementStatus,
  buyMedicineOf,
  type BuyUnit,
  inForce,
  supplierOf,
} from '../../shared/buying/data';

// The Price agreements list: its quick status chips and their counts, the
// Filter (supplier, unit), the search and the status colours.

// 'inForce' holds the active ones and those ending soon, so the list opens on
// every price that counts today.
export type AgrQuick = 'inForce' | 'ending' | 'upcoming' | 'expired';
export const agrQuicks: readonly AgrQuick[] = ['inForce', 'ending', 'upcoming', 'expired'];

export function inQuick(a: Agreement, q: AgrQuick): boolean {
  const s = agreementStatus(a);
  return q === 'inForce' ? inForce(a) : s === q;
}

export function agrCounts(list: readonly Agreement[]): Record<AgrQuick, number> {
  const out: Record<AgrQuick, number> = { inForce: 0, ending: 0, upcoming: 0, expired: 0 };
  for (const a of list) for (const q of agrQuicks) if (inQuick(a, q)) out[q]++;
  return out;
}

export interface AgrFilter {
  supplier: string | null;
  unit: BuyUnit | null;
}

export const noFilter: AgrFilter = { supplier: null, unit: null };

export const filtered = (list: readonly Agreement[], f: AgrFilter) =>
  list.filter((a) => (!f.supplier || a.supplier === f.supplier) && (!f.unit || a.unit === f.unit));

export const filterCount = (f: AgrFilter) => (f.supplier ? 1 : 0) + (f.unit ? 1 : 0);

// The search finds a supplier's name or code, a medicine's name or SKU, or the agreement's number.
export const searchAgr = textMatch<Agreement>((a) => [
  supplierOf(a.supplier).name,
  a.supplier,
  buyMedicineOf(a.sku).name,
  a.sku,
  a.id,
]);

// The status colours: in force green, ending amber, upcoming indigo, expired grey.
const tones = { active: 'passed', ending: 'warning', upcoming: 'info', expired: 'skipped' } as const;
export const agrTone = (s: AgreementStatus) => tones[s];
