import { Button, Popover, Portal, RadioGroup, Stack, Text } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { roles } from '../data';
import { filterBranches, filterCount, noFilter, type StatusFilter, statusFilters, type UserFilter } from '../filter';
import type { UserKey } from '../messages';
import { FilterChecks } from './FilterChecks';

// FilterButton opens the small filter panel (guidelines section 6, rule 1):
// role, branch and status, then Reset and Apply. The button shows how many
// filters are on. Desktop only: phones use SheetFilters.
export function FilterButton({ filter, onApply }: { filter: UserFilter; onApply(f: UserFilter): void }) {
  const { t } = useT<UserKey>();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<UserFilter>(filter);
  const count = filterCount(filter);

  return (
    <Popover.Root
      open={open}
      onOpenChange={(e) => {
        setOpen(e.open);
        if (e.open) setDraft(filter);
      }}
      positioning={{ placement: 'bottom-start' }}
    >
      <Popover.Trigger asChild>
        <Button size="sm" variant="outline" hideBelow="md" data-testid="filter-button">
          <icons.filter />
          {count > 0 ? t('user.filterCount', { n: count }) : t('user.filter')}
        </Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content w="64" data-testid="filter-panel">
            <Popover.Header>
              <Popover.Title fontWeight="semibold">{t('user.filterTitle')}</Popover.Title>
            </Popover.Header>
            <Popover.Body>
              <Stack gap="4">
                <FilterChecks
                  label={t('user.filterRole')}
                  options={roles}
                  text={(r) => t(`user.role.${r}`)}
                  checked={draft.roles}
                  onChange={(v) => setDraft((d) => ({ ...d, roles: v }))}
                />
                <FilterChecks
                  label={t('user.filterBranch')}
                  options={filterBranches}
                  text={(b) => t(`user.branch.${b}`)}
                  checked={draft.branches}
                  onChange={(v) => setDraft((d) => ({ ...d, branches: v }))}
                />
                <RadioGroup.Root
                  colorPalette="brand"
                  size="sm"
                  value={draft.status}
                  onValueChange={(e) => setDraft((d) => ({ ...d, status: (e.value ?? 'all') as StatusFilter }))}
                  aria-label={t('user.filterStatus')}
                >
                  <Stack gap="2">
                    <Text textStyle="xs" fontWeight="semibold" color="ink.muted" aria-hidden>
                      {t('user.filterStatus')}
                    </Text>
                    {statusFilters.map((v) => (
                      <RadioGroup.Item key={v} value={v} data-testid={`filter-status-${v}`}>
                        <RadioGroup.ItemHiddenInput />
                        <RadioGroup.ItemIndicator />
                        <RadioGroup.ItemText>{t(`user.status.${v}`)}</RadioGroup.ItemText>
                      </RadioGroup.Item>
                    ))}
                  </Stack>
                </RadioGroup.Root>
              </Stack>
            </Popover.Body>
            <Popover.Footer justifyContent="space-between">
              <Button size="sm" variant="ghost" onClick={() => setDraft(noFilter)}>
                {t('user.filterReset')}
              </Button>
              <Button
                size="sm"
                colorPalette="brand"
                onClick={() => {
                  onApply(draft);
                  setOpen(false);
                }}
                data-testid="filter-apply"
              >
                {t('user.filterApply')}
              </Button>
            </Popover.Footer>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
