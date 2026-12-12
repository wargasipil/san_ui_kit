import { Box, HStack, Stack, Text } from '@chakra-ui/react';
import { chartColors, useColorMode } from '@wargasipil/san-ui-kit';

const values = [42, 30, 24, 18, 14, 11, 8, 5];

// Canvas chart libraries cannot read CSS variables: chartColors(mode) gives
// the eight series colours of the current mode as plain hex strings.
export default function ChartColours() {
  const { mode } = useColorMode();
  const colours = chartColors(mode);
  const max = Math.max(...values);
  return (
    <Stack gap="2">
      {values.map((v, i) => (
        <HStack key={i} gap="3">
          <Text w="16" fontSize="xs" color="ink.muted" fontFamily="mono">
            chart.{i + 1}
          </Text>
          <Box h="4" rounded="sm" w={`${(v / max) * 100}%`} style={{ background: colours[i] }} />
          <Text fontSize="xs" color="ink.muted" fontFamily="mono">
            {colours[i]}
          </Text>
        </HStack>
      ))}
    </Stack>
  );
}
