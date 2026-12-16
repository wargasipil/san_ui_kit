import { Button, HStack, Tag } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { MfStatus } from '../data';
import type { MfKey } from '../messages';

export interface FilterChipsProps {
  statuses: readonly MfStatus[];
  onChange(statuses: MfStatus[]): void;
}

// FilterChips show the filters that are on, under the toolbar (guidelines
// section 6, rule 1), each removable, with "Clear all". Nothing shows while
// no filter is on. Desktop only: on phones the filter button's badge counts them.
export function FilterChips({ statuses, onChange }: FilterChipsProps) {
  const { t } = useT<MfKey>();
  if (statuses.length === 0) return null;
  const value = statuses.map((s) => t(`mf.status.${s}`)).join(', ');
  const label = t('mf.chipStatus', { value });
  return (
    <HStack gap="2" mb="3" wrap="wrap" hideBelow="md" data-testid="filter-chips">
      <Tag.Root size="lg" colorPalette="brand" variant="subtle" rounded="md">
        <Tag.Label>{label}</Tag.Label>
        <Tag.EndElement>
          <Tag.CloseTrigger aria-label={t('mf.chipRemove', { name: label })} onClick={() => onChange([])} />
        </Tag.EndElement>
      </Tag.Root>
      <Button size="xs" variant="ghost" color="ink.muted" onClick={() => onChange([])}>
        {t('mf.clearAll')}
      </Button>
    </HStack>
  );
}
