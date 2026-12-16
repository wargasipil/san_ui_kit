import { Button, Flex } from '@chakra-ui/react';

export interface SheetChoice<V extends string> {
  value: V;
  label: string;
}

export interface SheetChoicesProps<V extends string> {
  options: readonly SheetChoice<V>[];
  value: V;
  onChange(value: V): void;
  // testId names the row; each option gets `<testId>-<value>`.
  testId: string;
}

// SheetChoices is a pick-one row of 44 px chips inside a phone list's filter
// sheet (DataTable.FilterSheetSection): the period, the payment, the doctor.
// The chosen one is brand-tinted and pressed; a tap applies at once.
export function SheetChoices<V extends string>({ options, value, onChange, testId }: SheetChoicesProps<V>) {
  return (
    <Flex gap="2" wrap="wrap" data-testid={testId}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Button
            key={o.value}
            minH="11"
            size="sm"
            rounded="full"
            variant={on ? 'subtle' : 'outline'}
            colorPalette={on ? 'brand' : 'gray'}
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            data-testid={`${testId}-${o.value}`}
          >
            {o.label}
          </Button>
        );
      })}
    </Flex>
  );
}
