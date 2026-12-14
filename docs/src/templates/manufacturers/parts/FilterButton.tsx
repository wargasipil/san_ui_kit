import { Button, Checkbox, Popover, Portal, Stack } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { MfStatus } from '../data';
import type { MfKey } from '../messages';

export interface FilterButtonProps {
  // statuses are the statuses shown now; empty shows every manufacturer.
  statuses: readonly MfStatus[];
  onApply(statuses: MfStatus[]): void;
}

const all: MfStatus[] = ['active', 'archived'];

// FilterButton opens the small filter panel (guidelines section 6, rule 1):
// the status choices, then Reset and Apply. The button shows how many
// filters are on. Desktop only: phones use SheetFilters.
export function FilterButton({ statuses, onApply }: FilterButtonProps) {
  const { t } = useT<MfKey>();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<MfStatus[]>([...statuses]);
  const count = statuses.length > 0 ? 1 : 0;
  const toggle = (s: MfStatus, on: boolean) => setDraft((d) => (on ? [...d, s] : d.filter((x) => x !== s)));

  return (
    <Popover.Root
      open={open}
      onOpenChange={(e) => {
        setOpen(e.open);
        if (e.open) setDraft([...statuses]);
      }}
      positioning={{ placement: 'bottom-start' }}
    >
      <Popover.Trigger asChild>
        <Button size="sm" variant="outline" hideBelow="md" data-testid="filter-button">
          <icons.filter />
          {count > 0 ? t('mf.filterCount', { n: count }) : t('mf.filter')}
        </Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content w="64" data-testid="filter-panel">
            <Popover.Header>
              <Popover.Title fontWeight="semibold">{t('mf.filterTitle')}</Popover.Title>
            </Popover.Header>
            <Popover.Body>
              <Stack gap="2" role="group" aria-label={t('mf.filterStatus')}>
                {all.map((s) => (
                  <Checkbox.Root
                    key={s}
                    colorPalette="brand"
                    checked={draft.includes(s)}
                    onCheckedChange={(e) => toggle(s, e.checked === true)}
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                    <Checkbox.Label>{t(`mf.status.${s}`)}</Checkbox.Label>
                  </Checkbox.Root>
                ))}
              </Stack>
            </Popover.Body>
            <Popover.Footer justifyContent="space-between">
              <Button size="sm" variant="ghost" onClick={() => setDraft([])}>
                {t('mf.filterReset')}
              </Button>
              <Button
                size="sm"
                colorPalette="brand"
                onClick={() => {
                  // Both statuses are the same as no filter.
                  onApply(draft.length === all.length ? [] : draft);
                  setOpen(false);
                }}
                data-testid="filter-apply"
              >
                {t('mf.filterApply')}
              </Button>
            </Popover.Footer>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
