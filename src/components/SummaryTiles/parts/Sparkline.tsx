import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { Ref } from 'react';
import { useStyles } from '../context';
import { sparklinePoints } from '../sparkline';

export interface SummarySparklineProps extends Omit<HTMLChakraProps<'svg'>, 'values'> {
  // values is the series, oldest first.
  values: readonly number[];
  // label names the chart for screen readers: "Sold per day, last 30 days".
  label: string;
  ref?: Ref<SVGSVGElement>;
}

const W = 120;
const H = 32;

// Sparkline is a small line chart for a tile, in the brand colour (the first
// chart colour), stretched to the tile's width.
export function SummarySparkline({ values, label, css, ...rest }: SummarySparklineProps) {
  const styles = useStyles();
  return (
    <chakra.svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
      css={[styles.sparkline, css]}
      data-testid="sparkline"
      {...rest}
    >
      <polyline
        points={sparklinePoints(values, W, H)}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </chakra.svg>
  );
}
