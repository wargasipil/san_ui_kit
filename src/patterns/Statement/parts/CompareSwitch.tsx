import { Switch, type SystemStyleObject } from '@chakra-ui/react';

interface CompareSwitchProps {
  compare: boolean;
  onChange(compare: boolean): void;
  // label names the previous period ("vs 2025").
  label: string;
  css: SystemStyleObject;
}

// CompareSwitch turns the previous period's column on and off (rule 2): in
// the header's controls on desktop, in a bordered box beside the period
// button on phones.
export function CompareSwitch({ compare, onChange, label, css }: CompareSwitchProps) {
  return (
    <Switch.Root
      css={css}
      colorPalette="brand"
      size="sm"
      checked={compare}
      onCheckedChange={(d) => onChange(d.checked)}
      data-testid="statement-compare"
    >
      <Switch.HiddenInput />
      <Switch.Control />
      <Switch.Label>{label}</Switch.Label>
    </Switch.Root>
  );
}
