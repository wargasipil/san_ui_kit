import { type Agreement, agreementFor, type BuyUnit, startAgreements, supplierOf } from '../../shared/buying/data';

// The example's own small data: the warehouses goods are received into (the
// Warehouses example's), the shop's accounts a bill is paid from, and the
// person the example runs as. Made up.

export interface Place {
  id: string;
  name: string;
}

export const warehouses: readonly Place[] = [
  { id: 'depan', name: 'Gudang depan' },
  { id: 'belakang', name: 'Gudang belakang' },
  { id: 'bekasi', name: 'Cabang Bekasi' },
];

export const warehouseName = (id: string) => warehouses.find((w) => w.id === id)?.name ?? id;

export const accounts: readonly Place[] = [
  { id: 'ops', name: 'Bank Nusantara · operasional' },
  { id: 'safe', name: 'Brankas' },
];

// signedIn is the person the example runs as (the account in the shell).
export const signedIn = 'Rina';

// agreements are the prices agreed with the suppliers (the Price agreements
// example's); a PO line priced above the one in force is marked.
export const agreements: readonly Agreement[] = startAgreements();

export const agreedFor = (supplier: string, sku: string, unit: BuyUnit) =>
  supplier ? agreementFor(agreements, supplier, sku, unit) : undefined;

export const supplierName = (code: string) => supplierOf(code).name;
