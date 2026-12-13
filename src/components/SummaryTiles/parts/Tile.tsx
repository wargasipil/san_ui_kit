import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { SanSkeleton, useLoadingState } from '../../../loading';
import { useStyles } from '../context';

// SummaryTone colours a tile: 'warning' (amber) or 'danger' (red) when its
// answer needs attention, 'good' (green) when it reads well.
export type SummaryTone = 'neutral' | 'good' | 'warning' | 'danger';

export interface SummaryTileProps extends Omit<HTMLChakraProps<'div'>, 'children'> {
  // label is the question the tile answers: "Stock ready".
  label: ReactNode;
  // value is the big answer: "1,240".
  value?: ReactNode;
  // unit follows the value in a smaller size.
  unit?: ReactNode;
  // context is the one line under it: "lasts about 41 days".
  context?: ReactNode;
  tone?: SummaryTone;
  // chart is a small chart at the bottom of the tile (SummaryTiles.Sparkline).
  chart?: ReactNode;
  // loading shows skeleton shapes in place of the value and the context.
  loading?: boolean;
  ref?: Ref<HTMLDivElement>;
}

// Tile is one answer: a label, a big value and one line of context.
export function SummaryTile(props: SummaryTileProps) {
  const { label, value, unit, context, tone = 'neutral', chart, loading, css, ...rest } = props;
  const styles = useStyles();
  const load = useLoadingState(loading);
  return (
    <chakra.div css={[styles.tile, css]} data-tone={tone} data-testid="summary-tile" {...rest}>
      <chakra.div css={styles.label}>{label}</chakra.div>
      {load.show ? (
        <>
          <SanSkeleton css={styles.value} mt="1" w="60%" h="8" />
          <SanSkeleton mt="1.5" w="40%" h="3" />
        </>
      ) : load.timedOut ? null : (
        <>
          <chakra.div css={styles.valueRow}>
            <chakra.span css={styles.value}>{value}</chakra.span>
            {unit && <chakra.span css={styles.unit}>{unit}</chakra.span>}
          </chakra.div>
          {context && <chakra.div css={styles.context}>{context}</chakra.div>}
          {chart && <chakra.div css={styles.chart}>{chart}</chakra.div>}
        </>
      )}
    </chakra.div>
  );
}
