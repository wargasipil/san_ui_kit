import { HStack, List, Text } from '@chakra-ui/react';
import { StatusBadge, useT } from '@wargasipil/san-ui-kit';
import type { Step } from '../data';
import type { RunKey } from '../messages';

// StepList shows each step of the run with its status and how long it took.
export function StepList({ steps }: { steps: Step[] }) {
  const { t } = useT<RunKey>();
  return (
    <List.Root as="ol" variant="plain" gap="0">
      {steps.map((s, i) => (
        <List.Item key={s.name} py="2.5" borderTopWidth={i === 0 ? '0' : '1px'} borderColor="border">
          <HStack w="full" gap="3">
            <Text color="ink.muted" fontFamily="mono" fontSize="sm" w="5">
              {i + 1}
            </Text>
            <Text flex="1" color="ink">
              {t(s.name)}
            </Text>
            <Text color="ink.muted" fontSize="sm" fontVariantNumeric="tabular-nums">
              {s.took}
            </Text>
            <StatusBadge status={s.status} size="sm" />
          </HStack>
        </List.Item>
      ))}
    </List.Root>
  );
}
