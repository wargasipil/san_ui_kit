import type { FilterGroup } from './parts/FilterMenu';

// linkGroup turns a filter a link opened the page on (a batch, a medicine)
// into a group of the phone filter sheet: "Any", then the one value, chosen.
// Picking "Any" drops it, as the chip's x does on desktop.
export function linkGroup(name: string, value: string, label: string, onRemove: () => void): FilterGroup {
  return { name, value, options: [{ value, label }], onChange: (v) => v === null && onRemove() };
}
