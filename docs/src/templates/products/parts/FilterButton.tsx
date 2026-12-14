import { Button, chakra, Checkbox, NativeSelect, Popover, Portal, RadioGroup, Stack, Text } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { groups, subCategories } from '../choices';
import { filterCount, noFilter, type ProdFilter, type StockFilter, stockFilters } from '../filter';
import type { ProdKey } from '../messages';

// FilterButton opens the small filter panel (guidelines section 6, rule 1):
// the category (a whole group or one sub-category), the stock (all, low,
// out) and "expires within 3 months", then Reset and Apply. The button shows
// how many filters are on. Desktop only: phones use SheetFilters.
export function FilterButton({ filter, onApply }: { filter: ProdFilter; onApply(f: ProdFilter): void }) {
  const { t } = useT<ProdKey>();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ProdFilter>(filter);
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
          {count > 0 ? t('prod.filterCount', { n: count }) : t('prod.filter')}
        </Button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content w="72" data-testid="filter-panel">
            <Popover.Header>
              <Popover.Title fontWeight="semibold">{t('prod.filterTitle')}</Popover.Title>
            </Popover.Header>
            <Popover.Body>
              <Stack gap="4">
                <Stack gap="2">
                  <chakra.label htmlFor="prod-filter-category" textStyle="xs" fontWeight="semibold" color="ink.muted">
                    {t('prod.filterCategory')}
                  </chakra.label>
                  <NativeSelect.Root size="sm">
                    <NativeSelect.Field
                      id="prod-filter-category"
                      value={draft.category}
                      onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                      data-testid="filter-category"
                    >
                      <option value="">{t('prod.allCategories')}</option>
                      {groups.map((g) => (
                        <optgroup key={g.id} label={g.name}>
                          <option value={g.id}>{g.name}</option>
                          {subCategories
                            .filter((s) => s.parent === g.id)
                            .map((s) => (
                              <option key={s.id} value={s.id}>
                                {`${g.name} › ${s.name}`}
                              </option>
                            ))}
                        </optgroup>
                      ))}
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                </Stack>
                <RadioGroup.Root
                  colorPalette="brand"
                  size="sm"
                  value={draft.stock}
                  onValueChange={(e) => setDraft((d) => ({ ...d, stock: (e.value ?? 'all') as StockFilter }))}
                  aria-label={t('prod.filterStock')}
                >
                  <Stack gap="2">
                    <Text textStyle="xs" fontWeight="semibold" color="ink.muted" aria-hidden>
                      {t('prod.filterStock')}
                    </Text>
                    {stockFilters.map((v) => (
                      <RadioGroup.Item key={v} value={v} data-testid={`filter-stock-${v}`}>
                        <RadioGroup.ItemHiddenInput />
                        <RadioGroup.ItemIndicator />
                        <RadioGroup.ItemText>{t(`prod.stock.${v}`)}</RadioGroup.ItemText>
                      </RadioGroup.Item>
                    ))}
                  </Stack>
                </RadioGroup.Root>
                <Stack gap="2" role="group" aria-label={t('prod.filterExpiry')}>
                  <Text textStyle="xs" fontWeight="semibold" color="ink.muted" aria-hidden>
                    {t('prod.filterExpiry')}
                  </Text>
                  <Checkbox.Root
                    colorPalette="brand"
                    checked={draft.soon}
                    onCheckedChange={(e) => setDraft((d) => ({ ...d, soon: e.checked === true }))}
                    data-testid="filter-soon"
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                    <Checkbox.Label>{t('prod.soon')}</Checkbox.Label>
                  </Checkbox.Root>
                </Stack>
              </Stack>
            </Popover.Body>
            <Popover.Footer justifyContent="space-between">
              <Button size="sm" variant="ghost" onClick={() => setDraft(noFilter)}>
                {t('prod.filterReset')}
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
                {t('prod.filterApply')}
              </Button>
            </Popover.Footer>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}
