import { cx, litCells, type PixelTone } from '@pablo-v/core';
import type { ComponentPropsWithRef, CSSProperties, ReactNode } from 'react';

export type ChartDatum = number | { label: string; value: number };

interface Point {
  label: string | undefined;
  value: number;
}

const toPoints = (data: readonly ChartDatum[]): Point[] =>
  data.map((d) => (typeof d === 'number' ? { label: undefined, value: d } : d));

interface BaseProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  data: readonly ChartDatum[];
  /** What the chart shows, e.g. "Requests, last 24 hours". Starts the accessible summary. */
  label: string;
  /** Cell rows; the vertical resolution. */
  rows?: number;
  /** Side of one cell in px. */
  cellSize?: number;
  /** Tone of the highlighted column. @default 'accent' */
  tone?: PixelTone;
  /** Which column carries the tone; the rest stay neutral. @default 'last' */
  highlight?: 'last' | 'max' | 'none' | number;
  /** Formats values in the hover readout and the summary. */
  format?: (value: number) => string;
}

function summarise(label: string, points: Point[], format: (v: number) => string): string {
  if (points.length === 0) return `${label}: no data`;
  const values = points.map((p) => p.value);
  const last = values[values.length - 1] ?? 0;
  return `${label}: ${points.length} values, min ${format(Math.min(...values))}, max ${format(Math.max(...values))}, latest ${format(last)}`;
}

function highlightIndex(highlight: BaseProps['highlight'], points: Point[]): number {
  if (highlight === 'none') return -1;
  if (highlight === 'last') return points.length - 1;
  if (highlight === 'max') {
    const values = points.map((p) => p.value);
    return values.indexOf(Math.max(...values));
  }
  return highlight ?? -1;
}

interface FrameProps extends ComponentPropsWithRef<'div'> {
  kind: 'bar' | 'spark' | 'uptime';
  summary: string;
  rows: number;
  cellSize: number;
  tone: PixelTone;
  count: number;
}

function Frame({
  kind,
  summary,
  rows,
  cellSize,
  tone,
  count,
  className,
  style,
  ...rest
}: FrameProps) {
  return (
    <div
      role="img"
      aria-label={summary}
      className={cx('pxl-chart', className)}
      data-kind={kind}
      data-tone={tone}
      style={
        { '--_rows': rows, '--_cols': count, '--_cell': `${cellSize}px`, ...style } as CSSProperties
      }
      {...rest}
    />
  );
}

function Tip({ label, children }: { label: string | undefined; children: ReactNode }) {
  return (
    <span className="pxl-chart__tip" aria-hidden="true">
      {label && <span className="pxl-chart__tip-label">{label}</span>}
      {children}
    </span>
  );
}

function Column({
  index,
  count,
  tip,
  highlighted,
  status,
  children,
}: {
  index: number;
  count: number;
  tip: ReactNode;
  highlighted?: boolean;
  status?: UptimeStatus;
  children: ReactNode;
}) {
  return (
    <span
      className="pxl-chart__col"
      tabIndex={-1}
      data-highlight={highlighted || undefined}
      data-status={status}
      data-edge={index >= count / 2 ? 'end' : 'start'}
    >
      {children}
      {tip}
    </span>
  );
}

const cells = (rows: number, state: (row: number) => string | undefined) =>
  Array.from({ length: rows }, (_, row) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: fixed grid, the row is the identity
    <span key={row} className="pxl-chart__cell" data-lit={state(row)} />
  ));

export interface BarChartProps extends BaseProps {
  /** Top of the scale. @default the largest value */
  max?: number;
}

/**
 * Column chart drawn in cells, using the same lit-cell rounding as Progress.
 * Values are magnitudes from zero; negatives are drawn as zero.
 */
export function BarChart({
  data,
  max,
  rows = 8,
  cellSize = 6,
  tone = 'accent',
  highlight = 'last',
  format = String,
  label,
  ...rest
}: BarChartProps) {
  const points = toPoints(data);
  const top = max ?? Math.max(0, ...points.map((p) => p.value));
  const marked = highlightIndex(highlight, points);
  return (
    <Frame
      kind="bar"
      rows={rows}
      cellSize={cellSize}
      tone={tone}
      count={points.length}
      summary={summarise(label, points, format)}
      {...rest}
    >
      {points.map((point, i) => {
        // Anything above zero keeps at least one cell, so small values never read as none.
        const lit = point.value > 0 ? Math.max(1, litCells(point.value, top, rows)) : 0;
        return (
          <Column
            // biome-ignore lint/suspicious/noArrayIndexKey: series position is the identity
            key={i}
            index={i}
            count={points.length}
            tip={<Tip label={point.label}>{format(point.value)}</Tip>}
            highlighted={i === marked}
          >
            {cells(rows, (row) => (row < lit ? 'bar' : undefined))}
          </Column>
        );
      })}
    </Frame>
  );
}

export interface SparklineProps extends BaseProps {
  /** Lights the cells under the line too. @default false */
  area?: boolean;
}

/** Trend line as a dot-matrix: one lit cell per value, scaled between the series' min and max. */
export function Sparkline({
  data,
  rows = 6,
  cellSize = 4,
  tone = 'accent',
  highlight = 'last',
  area = false,
  format = String,
  label,
  ...rest
}: SparklineProps) {
  const points = toPoints(data);
  const values = points.map((p) => p.value);
  const lo = Math.min(...values);
  const span = Math.max(...values) - lo;
  const marked = highlightIndex(highlight, points);
  return (
    <Frame
      kind="spark"
      rows={rows}
      cellSize={cellSize}
      tone={tone}
      count={points.length}
      summary={summarise(label, points, format)}
      {...rest}
    >
      {points.map((point, i) => {
        const level =
          span > 0 ? Math.round(((point.value - lo) / span) * (rows - 1)) : (rows - 1) >> 1;
        return (
          <Column
            // biome-ignore lint/suspicious/noArrayIndexKey: series position is the identity
            key={i}
            index={i}
            count={points.length}
            tip={<Tip label={point.label}>{format(point.value)}</Tip>}
            highlighted={i === marked}
          >
            {cells(rows, (row) =>
              row === level ? 'line' : area && row < level ? 'area' : undefined,
            )}
          </Column>
        );
      })}
    </Frame>
  );
}

export type HeatmapDatum = number | null | { label: string; value: number | null };

export interface HeatmapProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Values in order; `null` marks a cell with no data. */
  data: readonly HeatmapDatum[];
  /** What the grid shows, e.g. "Commits, last 12 weeks". Starts the accessible summary. */
  label: string;
  /** Cells per column. Values fill each column top to bottom, so 7 lays out one week per column. @default 7 */
  rows?: number;
  /** Shades above zero. @default 4 */
  levels?: number;
  /** Value of the darkest shade. @default the largest value */
  max?: number;
  /** Side of one cell in px. @default 10 */
  cellSize?: number;
  /** @default 'accent' */
  tone?: PixelTone;
  /** Formats values in the hover readout and the summary. */
  format?: (value: number) => string;
}

/** Grid of shaded cells for activity, load or latency over time, like a contribution calendar. */
export function Heatmap({
  data,
  label,
  rows = 7,
  levels = 4,
  max,
  cellSize = 10,
  tone = 'accent',
  format = String,
  className,
  style,
  ...rest
}: HeatmapProps) {
  const cellsData = data.map((d) =>
    d === null || typeof d === 'number' ? { label: undefined, value: d } : d,
  );
  const known = cellsData.filter((c): c is Point => c.value !== null);
  const top = max ?? Math.max(0, ...known.map((c) => c.value));
  const columns = Math.ceil(cellsData.length / rows);
  return (
    <div
      role="img"
      aria-label={summarise(label, known, format)}
      className={cx('pxl-chart', 'pxl-heatmap', className)}
      data-tone={tone}
      style={
        {
          '--_rows': rows,
          '--_cell': `${cellSize}px`,
          '--_levels': levels,
          ...style,
        } as CSSProperties
      }
      {...rest}
    >
      {cellsData.map((cell, i) => {
        const shade =
          cell.value === null
            ? undefined
            : cell.value > 0
              ? Math.max(1, litCells(cell.value, top, levels))
              : 0;
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: series position is the identity
            key={i}
            className="pxl-heatmap__cell"
            tabIndex={-1}
            data-empty={shade === undefined || undefined}
            data-edge={Math.floor(i / rows) >= columns / 2 ? 'end' : 'start'}
            style={shade ? ({ '--_shade': shade } as CSSProperties) : undefined}
          >
            <Tip label={cell.label}>{cell.value === null ? '–' : format(cell.value)}</Tip>
          </span>
        );
      })}
    </div>
  );
}

export type UptimeStatus = 'up' | 'degraded' | 'down' | 'unknown';

export type UptimeDatum = UptimeStatus | { label: string; status: UptimeStatus };

const litRows = (status: UptimeStatus, rows: number) =>
  ({ up: rows, degraded: Math.ceil(rows / 2), down: 1, unknown: 0 })[status];

const defaultStatusLabels: Record<UptimeStatus, string> = {
  up: 'Operational',
  degraded: 'Degraded',
  down: 'Down',
  unknown: 'No data',
};

export interface UptimeGridProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** One status per period, oldest first. */
  data: readonly UptimeDatum[];
  /** What is monitored and over what period, e.g. "API, last 90 days". Starts the accessible summary. */
  label: string;
  /** Cells per column; the bar height. @default 4 */
  rows?: number;
  /** Side of one cell in px. @default 4 */
  cellSize?: number;
  /** Words for each status in the hover readout and the summary. */
  statusLabels?: Partial<Record<UptimeStatus, string>>;
}

/** Status-page strip: one column per period, coloured by whether the service was up. */
export function UptimeGrid({
  data,
  label,
  rows = 4,
  cellSize = 4,
  statusLabels,
  ...rest
}: UptimeGridProps) {
  const words = { ...defaultStatusLabels, ...statusLabels };
  const periods = data.map((d) => (typeof d === 'string' ? { label: undefined, status: d } : d));
  const tally = (status: UptimeStatus) => periods.filter((p) => p.status === status).length;
  const known = periods.length - tally('unknown');
  const ratio = known > 0 ? (tally('up') + tally('degraded')) / known : 0;
  const summary =
    known === 0
      ? `${label}: no data`
      : `${label}: ${Number((ratio * 100).toFixed(2))}% uptime over ${known} periods, ${(['down', 'degraded', 'unknown'] as const).map((s) => `${tally(s)} ${words[s].toLowerCase()}`).join(', ')}`;
  return (
    <Frame
      kind="uptime"
      rows={rows}
      cellSize={cellSize}
      tone="success"
      count={periods.length}
      summary={summary}
      {...rest}
    >
      {periods.map((period, i) => (
        <Column
          // biome-ignore lint/suspicious/noArrayIndexKey: series position is the identity
          key={i}
          index={i}
          count={periods.length}
          status={period.status}
          tip={<Tip label={period.label}>{words[period.status]}</Tip>}
        >
          {cells(rows, (row) => (row < litRows(period.status, rows) ? 'bar' : undefined))}
        </Column>
      ))}
    </Frame>
  );
}
