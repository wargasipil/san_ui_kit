import { HStack, Progress, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { givenOf, type Rx } from '../selling';
import type { RxPageKey } from '../messages';

// GivenCell shows how much of a prescription has been given: a bar and
// "2/3 items" (lines given in full, of all its lines).
export function GivenCell({ rx }: { rx: Rx }) {
  const { t } = useT<RxPageKey>();
  const g = givenOf(rx);
  return (
    <HStack gap="3" minW="10rem">
      <Progress.Root
        value={g.total ? (g.given / g.total) * 100 : 0}
        size="sm"
        colorPalette="brand"
        flex="1"
        maxW="7rem"
        aria-label={t('rx.givenLabel', g)}
      >
        <Progress.Track rounded="full">
          <Progress.Range />
        </Progress.Track>
      </Progress.Root>
      <Text textStyle="sm" whiteSpace="nowrap" fontVariantNumeric="tabular-nums">
        {t('rx.givenOf', g)}
      </Text>
    </HStack>
  );
}
