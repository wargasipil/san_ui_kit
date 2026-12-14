import type { Warehouse, WarehouseKind } from './data';
import type { FieldError } from './transfer';
import type { NewWarehouse } from './useWarehouses';

// The Add warehouse form: reading its fields and its checks.

export function readAdd(data: FormData): NewWarehouse {
  const text = (k: string) => String(data.get(k) ?? '').trim();
  const kind = text('kind') === 'reserve' ? 'reserve' : 'store';
  return { name: text('name'), kind: kind as WarehouseKind, address: text('address') };
}

// checkAdd: the name is required and new (in any case); the rest may stay
// as it is.
export function checkAdd(form: NewWarehouse, list: readonly Warehouse[]): { name?: FieldError } {
  if (form.name === '') return { name: { key: 'wh.err.name' } };
  const same = list.find((w) => w.name.toLowerCase() === form.name.toLowerCase());
  if (same) return { name: { key: 'wh.err.nameTaken', vars: { name: same.name } } };
  return {};
}
