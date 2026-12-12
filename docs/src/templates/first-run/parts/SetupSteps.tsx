import { Circle, HStack, List, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { FirstKey } from '../messages';

const steps: FirstKey[] = ['first.step1', 'first.step2', 'first.step3'];

// SetupSteps lists what the user does before the first connect, numbered.
export function SetupSteps() {
  const { t } = useT<FirstKey>();
  return (
    <List.Root as="ol" variant="plain" gap="3" textAlign="start" maxW="sm" mx="auto">
      {steps.map((s, i) => (
        <List.Item key={s}>
          <HStack gap="3" align="flex-start">
            <Circle size="6" bg="brand.subtle" color="brand.fg" fontSize="xs" fontWeight="semibold" flexShrink={0}>
              {i + 1}
            </Circle>
            <Text color="ink" fontSize="sm" pt="0.5">
              {t(s)}
            </Text>
          </HStack>
        </List.Item>
      ))}
    </List.Root>
  );
}
