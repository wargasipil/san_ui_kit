import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type Ref, useRef } from 'react';
import { type Translations, useTexts } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import { LoadingArea, SanSkeleton, useLoadingState } from '../../loading';
import { useSlotStyles } from '../../theme/recipe';
import type { barChartRecipe } from './BarChart.recipe';
import { BarChartLegend } from './parts/Legend';
import { BarChartPlot } from './parts/Plot';
import { BarChartValueTable } from './parts/ValueTable';
import { hasSeries } from './scale';
import { useWidth } from './useWidth';

// BarChart is a small bar chart in plain SVG: one bar per slot (a day, an
// hour), the current one solid brand (`highlight`) and the others soft, an
// optional dashed grey line for the same slots before (`compare`, last week)
// and a solid brand line for a second series (`line`, profit). It draws at
// its measured width; on narrow widths only every n-th x label shows so they
// never overlap. Screen readers get one picture named `label` and a hidden
// table of the numbers. Its looks are the `sanBarChart` slot recipe.
//
//   <BarChart label="Revenue, 7 days" data={days} highlight={6} format={short} />
//   <BarChart label="Revenue and profit" data={days} axis legend={{ bar: 'Revenue', line: 'Profit' }} />

export interface BarChartPoint {
  // label is the x label: 'Mon', '09', '1 Dec'.
  label: string;
  // value is the bar.
  value: number;
  // compare is the same slot before (last week): the dashed grey line.
  compare?: number;
  // line is a second series drawn as a solid brand line (profit).
  line?: number;
}

export const barChartTexts = {
  caption: 'barChart.caption',
  slot: 'barChart.slot',
  value: 'barChart.value',
  compare: 'barChart.compare',
  line: 'barChart.line',
  empty: 'barChart.empty',
  loading: 'loading.label',
  slow: 'loading.slow',
} as const satisfies Record<string, KitKey>;
export type BarChartTranslations = Translations<keyof typeof barChartTexts>;

export interface BarChartProps extends Omit<HTMLChakraProps<'div'>, 'children'> {
  data: BarChartPoint[];
  // label is the accessible name of the chart.
  label: string;
  // highlight is the index of the bar drawn solid (today, this hour).
  highlight?: number;
  // format shows a value on the axis ticks and in the screen-reader table.
  format?(value: number): string;
  // axis draws y gridlines with 3 ticks (0, half, top).
  axis?: boolean;
  // legend names the series at the top right; only the names given show.
  legend?: { bar?: string; compare?: string; line?: string };
  // height is the plot's height in px.
  height?: number;
  // loading shows skeleton bars (after 300 ms; see useLoadingState).
  loading?: boolean;
  // translations replaces the kit texts it shows (the table's caption and
  // headings, the empty line, the loading words).
  translations?: BarChartTranslations;
  ref?: Ref<HTMLDivElement>;
}

// Heights of the skeleton bars, in % of the plot.
const skeletonBars = [45, 70, 55, 85, 65, 90, 60];

export function BarChart({
  data,
  label,
  highlight,
  format = String,
  axis = false,
  legend,
  height = 160,
  loading,
  translations,
  css,
  ...rest
}: BarChartProps) {
  const texts = useTexts(barChartTexts, translations);
  const styles = useSlotStyles<typeof barChartRecipe>('sanBarChart');
  const load = useLoadingState(loading);
  const box = useRef<HTMLDivElement>(null);
  const width = useWidth(box);
  const withCompare = hasSeries(data, 'compare');
  const withLine = hasSeries(data, 'line');
  const showLegend = legend && (legend.bar || legend.compare || legend.line);

  return (
    <chakra.div data-testid="bar-chart" css={[styles.root, css]} {...rest}>
      {showLegend && <BarChartLegend legend={legend} styles={styles} />}
      <chakra.div ref={box} position="relative" w="full" minW="0">
        {load.show ? (
          <LoadingArea
            slow={load.slow}
            label={texts.text('loading')}
            translations={{ slow: texts.text('slow') }}
            css={styles.skeleton}
            h={`${height + 28}px`}
          >
            {skeletonBars.map((h, i) => (
              <SanSkeleton key={i} shape="block" h={`${(h / 100) * height}px`} css={styles.skeletonBar} />
            ))}
          </LoadingArea>
        ) : load.timedOut ? null : (
          <>
            <BarChartPlot
              data={data}
              width={width}
              height={height}
              highlight={highlight}
              axis={axis && data.length > 0}
              format={format}
              label={label}
              styles={styles}
            />
            {data.length === 0 && (
              <chakra.div css={styles.empty} data-testid="bar-chart-empty">
                {texts.text('empty')}
              </chakra.div>
            )}
            {data.length > 0 && (
              <BarChartValueTable
                data={data}
                format={format}
                caption={texts.text('caption', { label })}
                headings={{
                  slot: texts.text('slot'),
                  value: legend?.bar ?? texts.text('value'),
                  compare: withCompare ? (legend?.compare ?? texts.text('compare')) : undefined,
                  line: withLine ? (legend?.line ?? texts.text('line')) : undefined,
                }}
              />
            )}
          </>
        )}
      </chakra.div>
    </chakra.div>
  );
}
