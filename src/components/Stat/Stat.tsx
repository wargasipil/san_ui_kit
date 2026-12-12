import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { icons } from '../../icons';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { LoadingArea, SanSkeleton, useLoadingState } from '../../loading';
import { useSlotStyles } from '../../theme/recipe';
import type { statRecipe } from './Stat.recipe';

// Stat is a number tile: a label, a big value with tabular digits and an
// optional change against before (delta) with its trend. Its looks are the
// `sanStat` slot recipe. While `loading`, the label stays and the value and
// its change are skeleton shapes (after 300 ms; see useLoadingState).

export type Trend = 'up' | 'down' | 'flat';

export const statTexts = {
  up: 'stat.up',
  down: 'stat.down',
  flat: 'stat.flat',
  loading: 'loading.label',
  slow: 'loading.slow',
} as const satisfies Record<Trend | 'loading' | 'slow', KitKey>;
export type StatTranslations = Translations<keyof typeof statTexts>;

export interface StatProps extends Omit<HTMLChakraProps<'div'>, 'children'> {
  label: ReactNode;
  value?: ReactNode;
  // unit follows the value in a smaller size (ms, %, IDR).
  unit?: ReactNode;
  // delta is the change text, e.g. "+12%"; trend sets its arrow and colour.
  delta?: ReactNode;
  trend?: Trend;
  // goodWhen says which direction is good (default up): a falling error
  // count should be green.
  goodWhen?: 'up' | 'down';
  help?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  // loading shows a skeleton in place of the value and the change.
  loading?: boolean;
  // translations replaces the spoken trend words ("Up", "Down", "No change")
  // and the loading texts.
  translations?: StatTranslations;
  ref?: Ref<HTMLDivElement>;
}

const trendIcon = { up: icons.trendUp, down: icons.trendDown, flat: icons.trendFlat } as const;

export function Stat({
  label,
  value,
  unit,
  delta,
  trend = 'flat',
  goodWhen = 'up',
  help,
  size = 'md',
  loading,
  translations,
  css,
  ...rest
}: StatProps) {
  const texts = useTexts(statTexts, translations);
  const tone = trend === 'flat' ? 'neutral' : trend === goodWhen ? 'good' : 'bad';
  const styles = useSlotStyles<typeof statRecipe>('sanStat', { size, tone });
  const Icon = trendIcon[trend];
  const load = useLoadingState(loading);
  // The spoken word comes before the delta text: "Up +12%".
  const spoken = texts.text(trend, { value: '' }).trim();
  return (
    <chakra.div data-testid="stat" css={[styles.root, css]} {...rest}>
      <chakra.div css={styles.label}>{label}</chakra.div>
      {load.show ? (
        <LoadingArea
          slow={load.slow}
          label={texts.text('loading')}
          translations={{ slow: texts.text('slow') }}
          css={styles.skeleton}
        >
          <SanSkeleton css={styles.value} w="60%" />
          <SanSkeleton textStyle="xs" w="40%" />
        </LoadingArea>
      ) : load.timedOut ? null : (
        <chakra.div css={styles.valueRow}>
          <chakra.span css={styles.value}>{value}</chakra.span>
          {unit && <chakra.span css={styles.unit}>{unit}</chakra.span>}
        </chakra.div>
      )}
      {!load.show && !load.timedOut && (delta !== undefined || help) && (
        <chakra.div css={styles.footer}>
          {delta !== undefined && (
            <chakra.span css={styles.delta} data-trend={trend}>
              <Icon size={12} aria-hidden />
              <chakra.span srOnly>{spoken}</chakra.span>
              {delta}
            </chakra.span>
          )}
          {help && <chakra.span css={styles.help}>{help}</chakra.span>}
        </chakra.div>
      )}
    </chakra.div>
  );
}
