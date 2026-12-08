'use client';

import { cx, type PixelTone, usePrefersReducedMotion } from '@pablo-v/core';
import {
  type ComponentPropsWithRef,
  type CSSProperties,
  useEffect,
  useMemo,
  useState,
} from 'react';

/**
 * Rows of characters: `.`, `0` or a space is off, `1`–`9` lights dim to bright, any other
 * character lights fully. A string is split on newlines and each line trimmed, so it can be
 * indented in a template literal; mark leading off cells with `.`.
 */
export type MatrixFrame = string | readonly string[];

interface BaseProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Side of one cell in px. @default 6 */
  cellSize?: number;
  /** Space between cells in px. @default 2 */
  gap?: number;
  /** @default 'square' */
  shape?: 'square' | 'circle';
  /** Colour of lit cells. @default the current text colour */
  tone?: PixelTone;
  /** Accessible name. Without it the matrix is decorative and hidden from assistive tech. */
  label?: string;
}

interface StaticProps extends BaseProps {
  pattern: MatrixFrame;
  frames?: never;
  interval?: never;
  loop?: never;
}

interface AnimatedProps extends BaseProps {
  pattern?: never;
  /** Frames shown in turn. With reduced motion only the first is shown. */
  frames: readonly MatrixFrame[];
  /** Time each frame stays on screen, in ms. @default 120 */
  interval?: number;
  /** Starts over after the last frame; otherwise stops on it. @default true */
  loop?: boolean;
}

export type PixelMatrixProps = StaticProps | AnimatedProps;

const toRows = (frame: MatrixFrame): readonly string[] =>
  typeof frame === 'string'
    ? frame
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
    : frame;

function level(char: string | undefined): number {
  if (char === undefined || char === '.' || char === '0' || char === ' ') return 0;
  const digit = Number(char);
  return Number.isInteger(digit) ? digit / 9 : 1;
}

/** Dot-matrix display drawn from rows of characters, still or animated frame by frame. */
export function PixelMatrix({
  pattern,
  frames,
  interval = 120,
  loop = true,
  cellSize = 6,
  gap = 2,
  shape = 'square',
  tone,
  label,
  className,
  style,
  ...rest
}: PixelMatrixProps) {
  const parsed = useMemo(() => (frames ?? [pattern]).map(toRows), [frames, pattern]);
  const rows = Math.max(0, ...parsed.map((f) => f.length));
  const cols = Math.max(0, ...parsed.flatMap((f) => f.map((row) => row.length)));
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const count = parsed.length;
  const signature = parsed.map((f) => f.join('\n')).join('\f');

  // biome-ignore lint/correctness/useExhaustiveDependencies: restart when the frames' content changes, not their array identity
  useEffect(() => {
    setIndex(0);
    if (reduced || count < 2) return;
    const timer = setInterval(() => {
      setIndex((i) => {
        if (i + 1 < count) return i + 1;
        if (!loop) clearInterval(timer);
        return loop ? 0 : i;
      });
    }, interval);
    return () => clearInterval(timer);
  }, [signature, count, interval, loop, reduced]);

  const frame = parsed[reduced ? 0 : index] ?? [];
  const decorative = !label;
  return (
    <span
      role={decorative ? undefined : 'img'}
      aria-label={label || undefined}
      aria-hidden={decorative || undefined}
      className={cx('pxl-matrix', className)}
      data-shape={shape}
      data-tone={tone}
      style={
        {
          '--_cols': cols,
          '--_cell': `${cellSize}px`,
          '--_gap': `${gap}px`,
          ...style,
        } as CSSProperties
      }
      {...rest}
    >
      {Array.from({ length: rows * cols }, (_, i) => {
        const lit = level(frame[Math.floor(i / cols)]?.[i % cols]);
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed grid, the position is the identity
            key={i}
            className="pxl-matrix__cell"
            data-lit={lit > 0 || undefined}
            style={lit > 0 ? ({ '--_level': lit } as CSSProperties) : undefined}
          />
        );
      })}
    </span>
  );
}
