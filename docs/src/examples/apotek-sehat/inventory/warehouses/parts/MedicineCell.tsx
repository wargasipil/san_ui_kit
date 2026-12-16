import { chakra, Stack } from '@chakra-ui/react';
import { medicineOf } from '../data';

// MedicineCell leads a row of the warehouse's lists: the medicine's name,
// with its code and maker under it.
export function MedicineCell({ sku }: { sku: string }) {
  const m = medicineOf(sku);
  return (
    <Stack as="span" gap="0" minW="0">
      <chakra.span color="ink" fontWeight="medium" truncate>
        {m.name}
      </chakra.span>
      <chakra.span textStyle="xs" color="ink.muted" truncate>
        <chakra.span fontFamily="mono">{m.sku}</chakra.span> · {m.maker}
      </chakra.span>
    </Stack>
  );
}
