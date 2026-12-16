import { SegmentGroup } from '@chakra-ui/react';

export interface ChoiceProps<V extends string> {
  value: V;
  items: readonly { value: V; label: string }[];
  onChange(value: V): void;
  // labelledBy is the id of the row's label.
  labelledBy: string;
}

// Choice is a few options side by side (Indonesia / English, Light / Dark /
// Follow device): a segmented control whose chosen option is filled in the
// brand's colour.
export function Choice<V extends string>({ value, items, onChange, labelledBy }: ChoiceProps<V>) {
  return (
    <SegmentGroup.Root
      size="sm"
      value={value}
      aria-labelledby={labelledBy}
      onValueChange={(e) => {
        const next = items.find((i) => i.value === e.value);
        if (next) onChange(next.value);
      }}
      css={{
        '& [data-part=indicator]': { bg: 'brand.solid', boxShadow: 'none' },
        '& [data-part=item][data-state=checked]': { color: 'brand.contrast', fontWeight: 'semibold' },
      }}
    >
      <SegmentGroup.Indicator />
      <SegmentGroup.Items items={items.map((i) => ({ value: i.value, label: i.label }))} />
    </SegmentGroup.Root>
  );
}
