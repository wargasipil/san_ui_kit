import { chakra, type SystemStyleObject } from '@chakra-ui/react';
import {
  barPath,
  barSlots,
  type ChartPoint,
  chartMax,
  chartTicks,
  labelPlace,
  labelStep,
  linePath,
  shownLabel,
  tickWidth,
  yOf,
} from '../scale';

type Styles = Record<'plot' | 'bar' | 'barHighlight' | 'compare' | 'line' | 'grid' | 'tick' | 'xLabel', SystemStyleObject>;

export interface PlotProps {
  data: readonly ChartPoint[];
  width: number;
  height: number;
  highlight?: number;
  axis: boolean;
  format(value: number): string;
  label: string;
  styles: Styles;
}

// Room above the plot (half a tick text) and under it (the x labels).
const TOP = 6;
const BOTTOM = 22;

// Plot is the chart's SVG, drawn at the measured width: gridlines and ticks
// (with `axis`), the bars, the compare line (dashed) and the second line,
// and the x labels that fit. It is one picture for screen readers (role
// img); the table next to it carries the numbers.
export function BarChartPlot({ data, width, height, highlight, axis, format, label, styles }: PlotProps) {
  const max = chartMax(data);
  const ticks = chartTicks(max);
  const tickTexts = ticks.map(format);
  const left = axis ? tickWidth(tickTexts) : 0;
  const plotWidth = Math.max(0, width - left);
  const slots = barSlots(data.length, left, plotWidth);
  const longest = data.reduce((n, p) => Math.max(n, p.label.length), 0);
  const step = labelStep(data.length, plotWidth, longest * 6.5 + 10);
  const base = TOP + height;
  const y = (v: number) => TOP + yOf(v, max, height);
  const xs = slots.map((s) => s.center);
  const compare = linePath(xs, data.map((p) => p.compare), max, height, TOP);
  const line = linePath(xs, data.map((p) => p.line), max, height, TOP);

  return (
    <chakra.svg
      role="img"
      aria-label={label}
      width={width}
      height={base + BOTTOM}
      viewBox={`0 0 ${width} ${base + BOTTOM}`}
      css={styles.plot}
      data-testid="bar-chart-plot"
    >
      {axis &&
        ticks.map((t, i) => (
          <g key={t}>
            <chakra.line
              x1={left}
              x2={width}
              y1={y(t)}
              y2={y(t)}
              stroke="currentColor"
              strokeWidth="1"
              css={styles.grid}
            />
            <chakra.text
              x={left - 8}
              y={y(t)}
              textAnchor="end"
              dominantBaseline="middle"
              fill="currentColor"
              css={styles.tick}
            >
              {tickTexts[i]}
            </chakra.text>
          </g>
        ))}
      {data.map((p, i) => (
        <chakra.path
          key={`${p.label}-${i}`}
          d={barPath(slots[i].x, y(p.value), slots[i].width, base)}
          fill="currentColor"
          css={i === highlight ? styles.barHighlight : styles.bar}
          data-highlight={i === highlight ? '' : undefined}
          data-testid="bar-chart-bar"
        >
          <title>{`${p.label}: ${format(p.value)}`}</title>
        </chakra.path>
      ))}
      {compare && (
        <chakra.path
          d={compare}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeLinecap="round"
          css={styles.compare}
          data-testid="bar-chart-compare"
        />
      )}
      {line && (
        <chakra.path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          css={styles.line}
          data-testid="bar-chart-line"
        />
      )}
      {data.map((p, i) => {
        if (!shownLabel(i, data.length, step)) return null;
        const at = labelPlace(slots[i].center, p.label.length * 6.5, left, width);
        return (
          <chakra.text
            key={`${p.label}-${i}`}
            x={at.x}
            y={base + 15}
            textAnchor={at.anchor}
            fill="currentColor"
            css={styles.xLabel}
            data-testid="bar-chart-label"
          >
            {p.label}
          </chakra.text>
        );
      })}
    </chakra.svg>
  );
}
