import { Button, HStack, Tag } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { noFilter, type SupFilter } from '../filter';
import type { SupKey } from '../messages';

// FilterChips show the filters that are on, under the toolbar (guidelines
// section 6, rule 1), each removable, with "Clear all". Nothing shows while
// no filter is on. From md on; on phones the filter button's badge counts
// them.
export function FilterChips({ filter, onChange }: { filter: SupFilter; onChange(f: SupFilter): void }) {
  const { t } = useT<SupKey>();
  const chips: { id: string; label: string; clear: SupFilter }[] = [];
  if (filter.statuses.length > 0) {
    const value = filter.statuses.map((s) => t(`sup.status.${s}`)).join(', ');
    chips.push({ id: 'status', label: t('sup.chipStatus', { value }), clear: { ...filter, statuses: [] } });
  }
  if (filter.debt !== 'all') {
    chips.push({ id: 'debt', label: t('sup.chipDebt', { value: t(`sup.debt.${filter.debt}`) }), clear: { ...filter, debt: 'all' } });
  }
  if (chips.length === 0) return null;
  return (
    <HStack gap="2" mb="3" wrap="wrap" hideBelow="md" data-testid="filter-chips">
      {chips.map((c) => (
        <Tag.Root key={c.id} size="lg" colorPalette="brand" variant="subtle" rounded="md">
          <Tag.Label>{c.label}</Tag.Label>
          <Tag.EndElement>
            <Tag.CloseTrigger aria-label={t('sup.chipRemove', { name: c.label })} onClick={() => onChange(c.clear)} />
          </Tag.EndElement>
        </Tag.Root>
      ))}
      <Button size="xs" variant="ghost" color="ink.muted" onClick={() => onChange(noFilter)}>
        {t('sup.clearAll')}
      </Button>
    </HStack>
  );
}
