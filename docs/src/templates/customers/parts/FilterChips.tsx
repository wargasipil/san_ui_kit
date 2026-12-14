import { Button, HStack, Tag } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { FilterName } from '../filter';
import type { CustKey } from '../messages';

// FilterChips show the filters that are on, under the toolbar (guidelines
// section 6, rule 1), each removable, with "Clear all". Nothing shows while
// no filter is on. Desktop only: on phones the filter button's badge counts them.
export function FilterChips({ on, onChange }: { on: readonly FilterName[]; onChange(on: FilterName[]): void }) {
  const { t } = useT<CustKey>();
  if (on.length === 0) return null;
  return (
    <HStack gap="2" mb="3" wrap="wrap" hideBelow="md" data-testid="filter-chips">
      {on.map((f) => {
        const label = t(`cust.filter.${f}`);
        return (
          <Tag.Root key={f} size="lg" colorPalette="brand" variant="subtle" rounded="md">
            <Tag.Label>{label}</Tag.Label>
            <Tag.EndElement>
              <Tag.CloseTrigger aria-label={t('cust.chipRemove', { name: label })} onClick={() => onChange(on.filter((x) => x !== f))} />
            </Tag.EndElement>
          </Tag.Root>
        );
      })}
      <Button size="xs" variant="ghost" color="ink.muted" onClick={() => onChange([])}>
        {t('cust.clearAll')}
      </Button>
    </HStack>
  );
}
