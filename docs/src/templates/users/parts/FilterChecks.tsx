import { Checkbox, Stack, Text } from '@chakra-ui/react';

export interface FilterChecksProps<V extends string> {
  // label names the group (shown small above it, and its group's name).
  label: string;
  options: readonly V[];
  // text gives an option's label.
  text(value: V): string;
  checked: readonly V[];
  onChange(checked: V[]): void;
}

// FilterChecks is one part of the filter panel: its name, then a checkbox
// per choice (role, branch).
export function FilterChecks<V extends string>({ label, options, text, checked, onChange }: FilterChecksProps<V>) {
  return (
    <Stack gap="2" role="group" aria-label={label}>
      <Text textStyle="xs" fontWeight="semibold" color="ink.muted" aria-hidden>
        {label}
      </Text>
      {options.map((v) => (
        <Checkbox.Root
          key={v}
          colorPalette="brand"
          checked={checked.includes(v)}
          onCheckedChange={(e) =>
            onChange(e.checked === true ? options.filter((o) => o === v || checked.includes(o)) : checked.filter((x) => x !== v))
          }
          data-testid={`filter-${v}`}
        >
          <Checkbox.HiddenInput />
          <Checkbox.Control />
          <Checkbox.Label>{text(v)}</Checkbox.Label>
        </Checkbox.Root>
      ))}
    </Stack>
  );
}
