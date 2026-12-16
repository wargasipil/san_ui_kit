import { Box, Fieldset, Stack } from '@chakra-ui/react';
import type { ReactNode } from 'react';

// FieldGroup is one titled group of fields, so a long form reads in parts. A
// fieldset with its legend: screen readers name each field with its group.
export function FieldGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box borderTopWidth="1px" borderColor="border" pt="5">
      <Fieldset.Root>
        <Fieldset.Legend fontSize="md" fontWeight="semibold" color="ink" mb="1">
          {title}
        </Fieldset.Legend>
        <Fieldset.Content>
          <Stack gap="4">{children}</Stack>
        </Fieldset.Content>
      </Fieldset.Root>
    </Box>
  );
}
