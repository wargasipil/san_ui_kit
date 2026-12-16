import { Group, IconButton, Input } from '@chakra-ui/react';
import { MinusIcon, PlusIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

export interface StepperProps {
  value: number;
  max: number;
  onChange(value: number): void;
  // The accessible names of the three parts ("One less Paracetamol 500 mg").
  lessLabel: string;
  moreLabel: string;
  label: string;
  testId: string;
}

// Stepper is a cart line's quantity: minus, the number (typed or stepped)
// and plus. Going under one removes the line; it never goes over the stock.
export function Stepper({ value, max, onChange, lessLabel, moreLabel, label, testId }: StepperProps) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const commit = () => {
    const n = Number.parseInt(text, 10);
    if (Number.isFinite(n)) onChange(Math.min(n, max));
    else setText(String(value));
  };
  return (
    <Group attached>
      <IconButton size="sm" variant="outline" aria-label={lessLabel} onClick={() => onChange(value - 1)} data-testid={`${testId}-less`}>
        <MinusIcon />
      </IconButton>
      <Input
        size="sm"
        w="12"
        textAlign="center"
        inputMode="numeric"
        value={text}
        aria-label={label}
        onChange={(e) => setText(e.target.value.replace(/\D/g, ''))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
        }}
        fontVariantNumeric="tabular-nums"
        data-testid={`${testId}-qty`}
      />
      <IconButton
        size="sm"
        variant="outline"
        aria-label={moreLabel}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        data-testid={`${testId}-more`}
      >
        <PlusIcon />
      </IconButton>
    </Group>
  );
}
