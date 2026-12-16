import { Box, Flex, HStack, Stack, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { type Day, series } from '../data';
import type { DashKey } from '../messages';

const HEIGHT = 220; // px of the tallest bar

// RunsChart draws runs per day as stacked bars, one colour per workflow from
// the kit's chart tokens (chart.1, chart.2, ...), so it follows light and dark
// mode. A canvas chart library would take chartColors(mode) from the
// `/theme` entry instead. Screen readers get the numbers as the label.
export function RunsChart({ days }: { days: Day[] }) {
  const { t } = useT<DashKey>();
  const max = Math.max(...days.map((d) => d.counts.reduce((a, b) => a + b, 0)));
  const summary = days.map((d) => `${d.date.getDate()}: ${d.counts.reduce((a, b) => a + b, 0)}`).join(', ');
  return (
    <Stack gap="3">
      <Flex
        role="img"
        aria-label={t('dash.chartLabel', { summary })}
        align="flex-end"
        gap={{ base: '1', md: '2' }}
        h={`${HEIGHT + 20}px`}
      >
        {days.map((d) => (
          <Stack key={d.date.getTime()} flex="1" gap="1" align="stretch">
            <Flex direction="column-reverse" h={`${HEIGHT}px`} justify="flex-start">
              {d.counts.map((c, i) => (
                <Box
                  key={i}
                  h={`${(c / max) * HEIGHT}px`}
                  bg={`chart.${i + 1}`}
                  borderTopWidth="1px"
                  borderColor="surface"
                />
              ))}
            </Flex>
            <Text fontSize="2xs" color="ink.muted" textAlign="center" fontVariantNumeric="tabular-nums">
              {d.date.getDate()}
            </Text>
          </Stack>
        ))}
      </Flex>
      <HStack gap="4" wrap="wrap">
        {series.map((s, i) => (
          <HStack key={s} gap="1.5">
            <Box boxSize="2.5" rounded="sm" bg={`chart.${i + 1}`} />
            <Text fontSize="xs" color="ink.muted">
              {t(s)}
            </Text>
          </HStack>
        ))}
      </HStack>
    </Stack>
  );
}
