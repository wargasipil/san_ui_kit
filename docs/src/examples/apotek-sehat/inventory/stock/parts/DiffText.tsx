import { chakra } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { type CountLine, diffOf } from '../count';
import type { StkKey } from '../messages';

// DiffText is a line's difference: green "Match" when the count equals the
// system, red "-2" / "+3" otherwise, nothing before it is counted.
export function DiffText({ line, big = false }: { line: CountLine; big?: boolean }) {
  const { t } = useT<StkKey>();
  const d = diffOf(line);
  if (d === null) return null;
  return (
    <chakra.span
      color={d === 0 ? 'green.fg' : 'red.fg'}
      fontWeight="semibold"
      textStyle={big ? 'sm' : undefined}
      data-testid={`diff-${line.batch}`}
    >
      {d === 0 ? t('stk.cnt.match') : d > 0 ? `+${d}` : `${d}`}
    </chakra.span>
  );
}
