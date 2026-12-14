import { Button, HStack, Tag } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { supplierOf } from '../buying';
import { type AgrFilter, filterCount, noFilter } from '../filter';
import type { AgrPageKey } from '../messages';
import { unitText } from '../words';

// FilterChips show the filters while they are on (a supplier link opens the
// list with its chip), each removable, with "Clear all".
export function FilterChips({ filter, onChange }: { filter: AgrFilter; onChange(f: AgrFilter): void }) {
  const { t } = useT<AgrPageKey>();
  if (filterCount(filter) === 0) return null;
  const chips = [
    filter.supplier && {
      id: 'supplier',
      label: t('agr.chipSupplier', { value: supplierOf(filter.supplier).name }),
      clear: () => onChange({ ...filter, supplier: null }),
    },
    filter.unit && {
      id: 'unit',
      label: t('agr.chipUnit', { value: unitText(t, filter.unit) }),
      clear: () => onChange({ ...filter, unit: null }),
    },
  ].filter((c) => !!c);
  return (
    <HStack gap="2" mb="3" wrap="wrap" hideBelow="md" data-testid="filter-chips">
      {chips.map((c) => (
        <Tag.Root key={c.id} size="lg" colorPalette="brand" variant="subtle" rounded="md" data-testid={`chip-${c.id}`}>
          <Tag.Label>{c.label}</Tag.Label>
          <Tag.EndElement>
            <Tag.CloseTrigger aria-label={t('agr.chipRemove', { name: c.label })} onClick={c.clear} />
          </Tag.EndElement>
        </Tag.Root>
      ))}
      <Button size="xs" variant="ghost" color="ink.muted" onClick={() => onChange(noFilter)}>
        {t('agr.clearAll')}
      </Button>
    </HStack>
  );
}
