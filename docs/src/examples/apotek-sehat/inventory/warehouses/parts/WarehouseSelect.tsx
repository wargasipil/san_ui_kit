import { chakra, createListCollection, Select } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { useMemo } from 'react';
import type { Warehouse } from '../data';
import { number } from '../format';
import type { WhKey } from '../messages';
import { WarehouseIcon } from './WarehouseIcon';

export interface WarehouseSelectProps {
  warehouses: readonly Warehouse[];
  value: string | null;
  onChange(id: string): void;
  // kindsOf is how many medicines a warehouse holds, shown on the right.
  kindsOf(id: string): number;
  testId?: string;
}

// WarehouseSelect chooses a warehouse in the Move stock dialog: each choice
// shows the type's icon, the name and its count of medicines. Inside a Field
// it takes the field's label and invalid state.
export function WarehouseSelect({ warehouses, value, onChange, kindsOf, testId }: WarehouseSelectProps) {
  const { t, lang } = useT<WhKey>();
  const collection = useMemo(
    () => createListCollection({ items: [...warehouses], itemToString: (w) => w.name, itemToValue: (w) => w.id }),
    [warehouses],
  );
  const chosen = warehouses.find((w) => w.id === value);
  const line = (w: Warehouse) => (
    <chakra.span display="flex" alignItems="center" gap="2.5" w="full" minW="0">
      <WarehouseIcon kind={w.kind} size="sm" />
      <chakra.span fontWeight="medium" truncate flex="1" textAlign="start">
        {w.name}
      </chakra.span>
      <chakra.span textStyle="xs" color="ink.muted" whiteSpace="nowrap" fontVariantNumeric="tabular-nums">
        {t('wh.stock.count', { n: number(kindsOf(w.id), lang) })}
      </chakra.span>
    </chakra.span>
  );
  return (
    <Select.Root
      collection={collection}
      value={value ? [value] : []}
      onValueChange={(d) => d.value[0] && onChange(d.value[0])}
      positioning={{ sameWidth: true }}
      data-testid={testId}
    >
      <Select.HiddenSelect />
      <Select.Control>
        <Select.Trigger minH="11" pe="10">
          {chosen ? line(chosen) : <Select.ValueText placeholder={t('wh.form.pick')} />}
        </Select.Trigger>
        <Select.IndicatorGroup>
          <Select.Indicator />
        </Select.IndicatorGroup>
      </Select.Control>
      <Select.Positioner>
        <Select.Content>
          {warehouses.map((w) => (
            <Select.Item key={w.id} item={w} py="2" data-testid={testId ? `${testId}-${w.id}` : undefined}>
              {line(w)}
              <Select.ItemIndicator />
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Positioner>
    </Select.Root>
  );
}
