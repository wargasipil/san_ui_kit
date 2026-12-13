import { Button, ButtonGroup, Text } from '@chakra-ui/react';
import { useId } from 'react';

interface ChoiceProps<V extends string> {
  label: string;
  options: readonly { value: V; label: string }[];
  value: V;
  onChange(value: V): void;
  testId: string;
}

// Choice is one of the example's own controls (not part of the page): a
// label and a row of buttons, the chosen one filled in the brand's soft colour.
export function Choice<V extends string>({ label, options, value, onChange, testId }: ChoiceProps<V>) {
  const id = useId();
  return (
    <>
      <Text textStyle="xs" color="ink.muted" id={id}>
        {label}
      </Text>
      <ButtonGroup size="xs" variant="outline" attached role="group" aria-labelledby={id} data-testid={testId}>
        {options.map((o) => (
          <Button
            key={o.value}
            aria-pressed={o.value === value}
            colorPalette={o.value === value ? 'brand' : 'gray'}
            variant={o.value === value ? 'subtle' : 'outline'}
            onClick={() => onChange(o.value)}
            data-testid={`${testId}-${o.value}`}
          >
            {o.label}
          </Button>
        ))}
      </ButtonGroup>
    </>
  );
}
