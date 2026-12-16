import { Button, HStack, Tag } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { noFilter, type UserFilter } from '../filter';
import type { UserKey } from '../messages';

// FilterChips show the filters that are on, under the toolbar (guidelines
// section 6, rule 1), each removable, with "Clear all". Nothing shows while
// no filter is on. Desktop only: on phones the filter button's badge counts them.
export function FilterChips({ filter, onChange }: { filter: UserFilter; onChange(f: UserFilter): void }) {
  const { t } = useT<UserKey>();
  const chips: { id: string; label: string; clear: UserFilter }[] = [];
  if (filter.roles.length > 0) {
    const value = filter.roles.map((r) => t(`user.role.${r}`)).join(', ');
    chips.push({ id: 'role', label: t('user.chipRole', { value }), clear: { ...filter, roles: [] } });
  }
  if (filter.branches.length > 0) {
    const value = filter.branches.map((b) => t(`user.branch.${b}`)).join(', ');
    chips.push({ id: 'branch', label: t('user.chipBranch', { value }), clear: { ...filter, branches: [] } });
  }
  if (filter.status !== 'all') {
    const value = t(`user.status.${filter.status}`);
    chips.push({ id: 'status', label: t('user.chipStatus', { value }), clear: { ...filter, status: 'all' } });
  }
  if (chips.length === 0) return null;
  return (
    <HStack gap="2" mb="3" wrap="wrap" hideBelow="md" data-testid="filter-chips">
      {chips.map((c) => (
        <Tag.Root key={c.id} size="lg" colorPalette="brand" variant="subtle" rounded="md">
          <Tag.Label>{c.label}</Tag.Label>
          <Tag.EndElement>
            <Tag.CloseTrigger aria-label={t('user.chipRemove', { name: c.label })} onClick={() => onChange(c.clear)} />
          </Tag.EndElement>
        </Tag.Root>
      ))}
      <Button size="xs" variant="ghost" color="ink.muted" onClick={() => onChange(noFilter)}>
        {t('user.clearAll')}
      </Button>
    </HStack>
  );
}
