import { chakra } from '@chakra-ui/react';
import { icons } from '../../../icons';
import { useStatement } from '../context';
import { changeOf, formatChange } from '../format';

interface ChangeCellProps {
  current: number | null | undefined;
  previous: number | null | undefined;
}

const arrows = { up: icons.trendUp, down: icons.trendDown, flat: icons.trendFlat };

// ChangeCell is the change column's cell (rule 2): the change against the
// previous period in whole percent, green with an up arrow, red with a down
// arrow, grey when it is flat. Screen readers hear "up 12%".
export function ChangeCell({ current, previous }: ChangeCellProps) {
  const { styles, texts } = useStatement();
  const change = changeOf(current, previous);
  if (!change) return <chakra.td css={styles.changeCell} data-empty="" data-testid="statement-change" />;
  const Arrow = arrows[change.direction];
  return (
    <chakra.td css={styles.changeCell} data-direction={change.direction} data-testid="statement-change">
      <span>
        <Arrow aria-hidden />
        <chakra.span srOnly>{texts.text(change.direction)} </chakra.span>
        {formatChange(change, texts.lang)}
      </span>
    </chakra.td>
  );
}
