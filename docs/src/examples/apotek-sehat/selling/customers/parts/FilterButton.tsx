import { Button, Checkbox, Popover, Portal, Stack } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { type FilterName, filterNames } from '../filter';
import type { CustKey } from '../messages';

export interface FilterButtonProps {
  // on are the filters that are on; empty shows every customer.
  on: readonly FilterName[];
  onApply(on: FilterName[]): void;
}

// FilterButton opens the small filter panel (guidelines section 6, rule 1):
// has BPJS, has NPWP, needs attention, then Reset and Apply. The button
// shows how many filters are on. Desktop only: phones use SheetFilters.
export function FilterButton({ on, onApply }: FilterButtonProps) {
  const { t } = useT<CustKey>();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<FilterName[]>([...on]);
  const toggle = (f: FilterName, checked: boolean) => setDraft((d) => (checked ? [...d, f] : d.filter((x) => x !== f)));

  return (
    <Popover.Root
      open={open}
      onOpenChange={(e) => {
        setOpen(e.open);
        if (e.open) setDraft([...on]);
      }}
      positioning={{ placement: 'bottom-start' }}
    >
      <Popover.Trigger asChild>
        <Button size="sm" variant="outline" hideBelow="md" data-testid="filter-button">
          <icons.filter />
          {on.length > 0 ? t('cust.filterCount', { n: on.length }) : t('cust.filter')}
        </Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content w="64" data-testid="filter-panel">
            <Popover.Header>
              <Popover.Title fontWeight="semibold">{t('cust.filterTitle')}</Popover.Title>
            </Popover.Header>
            <Popover.Body>
              <Stack gap="2" role="group" aria-label={t('cust.filterShow')}>
                {filterNames.map((f) => (
                  <Checkbox.Root
                    key={f}
                    colorPalette="brand"
                    checked={draft.includes(f)}
                    onCheckedChange={(e) => toggle(f, e.checked === true)}
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                    <Checkbox.Label>{t(`cust.filter.${f}`)}</Checkbox.Label>
                  </Checkbox.Root>
                ))}
              </Stack>
            </Popover.Body>
            <Popover.Footer justifyContent="space-between">
              <Button size="sm" variant="ghost" onClick={() => setDraft([])}>
                {t('cust.filterReset')}
              </Button>
              <Button
                size="sm"
                colorPalette="brand"
                onClick={() => {
                  onApply(filterNames.filter((f) => draft.includes(f)));
                  setOpen(false);
                }}
                data-testid="filter-apply"
              >
                {t('cust.filterApply')}
              </Button>
            </Popover.Footer>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
