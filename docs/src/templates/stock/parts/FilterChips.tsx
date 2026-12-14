import { Button, HStack, Tag } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { StkKey } from '../messages';

export interface Chip {
  key: string;
  label: string;
  onRemove(): void;
}

// FilterChips show the filters that are on, each removable, with "Clear all"
// (guidelines section 6, rule 1); nothing while none is on. From md on;
// on phones the filter button's badge counts them.
export function FilterChips({ chips, onClear }: { chips: readonly Chip[]; onClear(): void }) {
  const { t } = useT<StkKey>();
  if (chips.length === 0) return null;
  return (
    <HStack gap="2" mb="3" wrap="wrap" hideBelow="md" data-testid="filter-chips">
      {chips.map((c) => (
        <Tag.Root key={c.key} size="lg" colorPalette="brand" variant="subtle" rounded="md">
          <Tag.Label>{c.label}</Tag.Label>
          <Tag.EndElement>
            <Tag.CloseTrigger aria-label={t('stk.chipRemove', { name: c.label })} onClick={c.onRemove} />
          </Tag.EndElement>
        </Tag.Root>
      ))}
      <Button size="xs" variant="ghost" color="ink.muted" onClick={onClear}>
        {t('stk.clearAll')}
      </Button>
    </HStack>
  );
}
