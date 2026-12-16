import { Button, Checkbox, Popover, Portal, RadioGroup, Stack, Text } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { SupStatus } from '../data';
import { type DebtFilter, debtFilters, filterCount, noFilter, type SupFilter } from '../filter';
import type { SupKey } from '../messages';

const statuses: SupStatus[] = ['active', 'archived'];

// FilterButton opens the small filter panel (guidelines section 6, rule 1):
// the status choices and the debt (all, owing, past due), then Reset and
// Apply. The button shows how many filters are on. From md on; phones get
// the same filters in the filter sheet (PhoneFilters).
export function FilterButton({ filter, onApply }: { filter: SupFilter; onApply(f: SupFilter): void }) {
  const { t } = useT<SupKey>();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<SupFilter>(filter);
  const count = filterCount(filter);
  const toggle = (s: SupStatus, on: boolean) =>
    setDraft((d) => ({ ...d, statuses: on ? [...d.statuses, s] : d.statuses.filter((x) => x !== s) }));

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
          {count > 0 ? t('sup.filterCount', { n: count }) : t('sup.filter')}
        </Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content w="64" data-testid="filter-panel">
            <Popover.Header>
              <Popover.Title fontWeight="semibold">{t('sup.filterTitle')}</Popover.Title>
            </Popover.Header>
            <Popover.Body>
              <Stack gap="4">
                <Stack gap="2" role="group" aria-label={t('sup.filterStatus')}>
                  <Text textStyle="xs" fontWeight="semibold" color="ink.muted" aria-hidden>
                    {t('sup.filterStatus')}
                  </Text>
                  {statuses.map((s) => (
                    <Checkbox.Root
                      key={s}
                      colorPalette="brand"
                      checked={draft.statuses.includes(s)}
                      onCheckedChange={(e) => toggle(s, e.checked === true)}
                    >
                      <Checkbox.HiddenInput />
                      <Checkbox.Control />
                      <Checkbox.Label>{t(`sup.status.${s}`)}</Checkbox.Label>
                    </Checkbox.Root>
                  ))}
                </Stack>
                <RadioGroup.Root
                  colorPalette="brand"
                  size="sm"
                  value={draft.debt}
                  onValueChange={(e) => setDraft((d) => ({ ...d, debt: (e.value ?? 'all') as DebtFilter }))}
                  aria-label={t('sup.filterDebt')}
                >
                  <Stack gap="2">
                    <Text textStyle="xs" fontWeight="semibold" color="ink.muted" aria-hidden>
                      {t('sup.filterDebt')}
                    </Text>
                    {debtFilters.map((v) => (
                      <RadioGroup.Item key={v} value={v} data-testid={`filter-debt-${v}`}>
                        <RadioGroup.ItemHiddenInput />
                        <RadioGroup.ItemIndicator />
                        <RadioGroup.ItemText>{t(`sup.debt.${v}`)}</RadioGroup.ItemText>
                      </RadioGroup.Item>
                    ))}
                  </Stack>
                </RadioGroup.Root>
              </Stack>
            </Popover.Body>
            <Popover.Footer justifyContent="space-between">
              <Button size="sm" variant="ghost" onClick={() => setDraft(noFilter)}>
                {t('sup.filterReset')}
              </Button>
              <Button
                size="sm"
                colorPalette="brand"
                onClick={() => {
                  // Both statuses are the same as no status filter.
                  onApply({ ...draft, statuses: draft.statuses.length === statuses.length ? [] : draft.statuses });
                  setOpen(false);
                }}
                data-testid="filter-apply"
              >
                {t('sup.filterApply')}
              </Button>
            </Popover.Footer>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
