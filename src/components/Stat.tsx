import { Badge, Box, HStack, Text } from '@chakra-ui/react';
import { ArrowDownRightIcon, ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useT } from '../i18n/context';

// Stat is a number tile: a label, a big value with tabular digits and an
// optional change against before (delta) with its trend.

export type Trend = 'up' | 'down' | 'flat';

export interface StatProps {
  label: ReactNode;
  value: ReactNode;
  // unit follows the value in a smaller size (ms, %, IDR).
  unit?: ReactNode;
  // delta is the change text, e.g. "+12%"; trend sets its arrow and colour.
  delta?: ReactNode;
  trend?: Trend;
  // goodWhen says which direction is good (default up): a falling error
  // count should be green.
  goodWhen?: 'up' | 'down';
  help?: ReactNode;
}

const trendIcon = { up: ArrowUpRightIcon, down: ArrowDownRightIcon, flat: ArrowRightIcon } as const;

export function Stat({ label, value, unit, delta, trend = 'flat', goodWhen = 'up', help }: StatProps) {
  const { t } = useT();
  const Icon = trendIcon[trend];
  const palette = trend === 'flat' ? 'gray' : trend === goodWhen ? 'green' : 'red';
  const spoken = trend === 'flat' ? t('stat.flat') : t(`stat.${trend}`, { value: '' }).trim();
  return (
    <Box
      borderWidth="1px"
      borderColor="border"
      rounded="lg"
      bg="surface"
      p="4"
      data-testid="stat"
      css={{ fontVariantNumeric: 'tabular-nums' }}
    >
      <Text fontSize="sm" color="ink.muted">
        {label}
      </Text>
      <HStack gap="1" align="baseline" mt="1">
        <Text fontSize="2xl" fontWeight="semibold" color="ink" lineHeight="short">
          {value}
        </Text>
        {unit && (
          <Text as="span" fontSize="sm" color="ink.muted">
            {unit}
          </Text>
        )}
      </HStack>
      {(delta !== undefined || help) && (
        <HStack gap="2" wrap="wrap" mt="1.5">
          {delta !== undefined && (
            <Badge colorPalette={palette} variant="subtle" gap="1" data-trend={trend}>
              <Icon size={12} aria-hidden />
              <Text as="span" srOnly>
                {spoken}
              </Text>
              {delta}
            </Badge>
          )}
          {help && (
            <Text as="span" fontSize="xs" color="ink.muted">
              {help}
            </Text>
          )}
        </HStack>
      )}
    </Box>
  );
}
