import { chakra, HStack, Progress } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import type { Progress as CountProgressData } from '../count';
import { number } from '../format';
import type { StkKey } from '../messages';

// CountProgress shows how far the count is: a bar, "806 / 1,284 counted"
// and, in red, how many lines differ.
export function CountProgress({ p }: { p: CountProgressData }) {
  const { t, lang } = useT<StkKey>();
  return (
    <HStack gap="4" mb="4" wrap="wrap" data-testid="count-progress">
      <Progress.Root value={p.counted} max={Math.max(1, p.total)} size="sm" colorPalette="brand" flex="1" minW="40">
        <Progress.Track rounded="full">
          <Progress.Range />
        </Progress.Track>
      </Progress.Root>
      <chakra.span fontWeight="semibold">
        {t('stk.cnt.progress', { counted: number(p.counted, lang), total: number(p.total, lang) })}
      </chakra.span>
      {p.diff > 0 && (
        <chakra.span color="red.fg" fontWeight="semibold">
          {t('stk.cnt.diffs', { n: number(p.diff, lang) })}
        </chakra.span>
      )}
    </HStack>
  );
}
