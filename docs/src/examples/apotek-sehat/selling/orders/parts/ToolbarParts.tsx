import { Button, HStack, IconButton, Menu, Portal, Tag } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { CalendarIcon, ChevronDownIcon, DownloadIcon, FilterIcon } from 'lucide-react';
import { type PayKind, payText } from '../selling';
import { type OrderFilter, type Period, payKinds, periods } from '../filter';
import type { OrdersKey } from '../messages';

export interface ToolbarPartsProps {
  period: Period;
  onPeriod(p: Period): void;
  filter: OrderFilter;
  onFilter(f: OrderFilter): void;
  onExport(): void;
}

// PeriodMenu picks the period the list and its tiles cover (today first).
export function PeriodMenu({ period, onPeriod }: Pick<ToolbarPartsProps, 'period' | 'onPeriod'>) {
  const { t } = useT<OrdersKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-start' }}>
      <Menu.Trigger asChild>
        <Button
          size="sm"
          variant="outline"
          hideBelow="md"
          aria-label={`${t('ord.period')}: ${t(`ord.period.${period}`)}`}
          data-testid="period"
        >
          <CalendarIcon />
          {t(`ord.period.${period}`)}
          <ChevronDownIcon />
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="44">
            <Menu.RadioItemGroup value={period} onValueChange={({ value }) => onPeriod(value as Period)}>
              {periods.map((p) => (
                <Menu.RadioItem key={p} value={p}>
                  {t(`ord.period.${p}`)}
                  <Menu.ItemIndicator />
                </Menu.RadioItem>
              ))}
            </Menu.RadioItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

// FilterMenu filters by how the sale was paid; its count shows on the button.
export function FilterMenu({ filter, onFilter }: Pick<ToolbarPartsProps, 'filter' | 'onFilter'>) {
  const { t } = useT<OrdersKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-start' }}>
      <Menu.Trigger asChild>
        <Button size="sm" variant="outline" hideBelow="md" data-testid="filter">
          <FilterIcon />
          {t('ord.filter')}
          {filter.pay && ' · 1'}
        </Button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content minW="48">
            <Menu.ItemGroup>
              <Menu.ItemGroupLabel>{t('ord.filterPay')}</Menu.ItemGroupLabel>
              <Menu.RadioItemGroup
                value={filter.pay ?? 'any'}
                onValueChange={({ value }) => onFilter({ pay: value === 'any' ? null : (value as PayKind) })}
              >
                <Menu.RadioItem value="any">
                  {t('ord.filterAny')}
                  <Menu.ItemIndicator />
                </Menu.RadioItem>
                {payKinds.map((p) => (
                  <Menu.RadioItem key={p} value={p}>
                    {payText(t, p)}
                    <Menu.ItemIndicator />
                  </Menu.RadioItem>
                ))}
              </Menu.RadioItemGroup>
            </Menu.ItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

// FilterChips show the payment filter while it is on, removable, with "Clear all".
export function FilterChips({ filter, onFilter }: Pick<ToolbarPartsProps, 'filter' | 'onFilter'>) {
  const { t } = useT<OrdersKey>();
  if (!filter.pay) return null;
  const label = t('ord.chipPay', { value: payText(t, filter.pay) });
  return (
    <HStack gap="2" mb="3" wrap="wrap" hideBelow="md" data-testid="filter-chips">
      <Tag.Root size="lg" colorPalette="brand" variant="subtle" rounded="md">
        <Tag.Label>{label}</Tag.Label>
        <Tag.EndElement>
          <Tag.CloseTrigger aria-label={t('ord.chipRemove', { name: label })} onClick={() => onFilter({ pay: null })} />
        </Tag.EndElement>
      </Tag.Root>
      <Button size="xs" variant="ghost" color="ink.muted" onClick={() => onFilter({ pay: null })}>
        {t('ord.clearAll')}
      </Button>
    </HStack>
  );
}

// TableMenu is the toolbar's "...": export the sales shown.
export function TableMenu({ onExport }: Pick<ToolbarPartsProps, 'onExport'>) {
  const { t } = useT<OrdersKey>();
  return (
    <Menu.Root positioning={{ placement: 'bottom-end' }}>
      <Menu.Trigger asChild>
        <IconButton size="sm" variant="outline" aria-label={t('ord.more')} data-testid="table-menu">
          <icons.more />
        </IconButton>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Item value="export" onSelect={onExport}>
              <DownloadIcon />
              {t('ord.export')}
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
