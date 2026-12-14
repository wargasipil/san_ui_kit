import { Button, HStack, Tag } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { categoryPath } from '../choices';
import { noFilter, type ProdFilter } from '../filter';
import type { ProdKey } from '../messages';

// FilterChips show the filters that are on, under the toolbar (guidelines
// section 6, rule 1), each removable, with "Clear all". Nothing shows while
// no filter is on. Desktop only: on phones the filter button's badge counts them.
export function FilterChips({ filter, onChange }: { filter: ProdFilter; onChange(f: ProdFilter): void }) {
  const { t } = useT<ProdKey>();
  const chips: { id: string; label: string; clear: ProdFilter }[] = [];
  if (filter.category) {
    const value = categoryPath(filter.category);
    chips.push({ id: 'category', label: t('prod.chipCategory', { value }), clear: { ...filter, category: '' } });
  }
  if (filter.stock !== 'all') {
    const value = t(`prod.stock.${filter.stock}`);
    chips.push({ id: 'stock', label: t('prod.chipStock', { value }), clear: { ...filter, stock: 'all' } });
  }
  if (filter.soon) chips.push({ id: 'soon', label: t('prod.chipSoon'), clear: { ...filter, soon: false } });
  if (chips.length === 0) return null;
  return (
    <HStack gap="2" mb="3" wrap="wrap" hideBelow="md" data-testid="filter-chips">
      {chips.map((c) => (
        <Tag.Root key={c.id} size="lg" colorPalette="brand" variant="subtle" rounded="md">
          <Tag.Label>{c.label}</Tag.Label>
          <Tag.EndElement>
            <Tag.CloseTrigger aria-label={t('prod.chipRemove', { name: c.label })} onClick={() => onChange(c.clear)} />
          </Tag.EndElement>
        </Tag.Root>
      ))}
      <Button size="xs" variant="ghost" color="ink.muted" onClick={() => onChange(noFilter)}>
        {t('prod.clearAll')}
      </Button>
    </HStack>
  );
}
