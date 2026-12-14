import { chakra, type SystemStyleObject } from '@chakra-ui/react';

export interface BarChartLegendTexts {
  bar?: string;
  compare?: string;
  line?: string;
}

type Styles = Record<'legend' | 'legendItem' | 'swatch', SystemStyleObject>;

const kinds = ['bar', 'compare', 'line'] as const;

// Legend names the series at the chart's top right: a soft bar, a dashed
// line, a solid line, each with its swatch. Only the names given show. It
// is hidden from screen readers: the table's column headings say the same.
export function BarChartLegend({ legend, styles }: { legend: BarChartLegendTexts; styles: Styles }) {
  return (
    <chakra.div css={styles.legend} aria-hidden data-testid="bar-chart-legend">
      {kinds.map((kind) =>
        legend[kind] ? (
          <chakra.span key={kind} css={styles.legendItem}>
            <chakra.span css={styles.swatch} data-kind={kind} />
            {legend[kind]}
          </chakra.span>
        ) : null,
      )}
    </chakra.div>
  );
}
