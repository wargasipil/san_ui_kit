import { Switch } from '@chakra-ui/react';

export interface ToggleProps {
  checked: boolean;
  onChange(checked: boolean): void;
  // labelledBy is the id of the row's label, which names the switch.
  labelledBy: string;
}

// Toggle is an on/off setting: a switch named by its row's label.
export function Toggle({ checked, onChange, labelledBy }: ToggleProps) {
  return (
    <Switch.Root colorPalette="brand" checked={checked} onCheckedChange={(d) => onChange(d.checked)} ids={{ label: labelledBy }}>
      <Switch.HiddenInput />
      <Switch.Control />
    </Switch.Root>
  );
}
