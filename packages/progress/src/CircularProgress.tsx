import { clamp, cx, litCells, type PixelSize, type PixelTone } from '@pablo-v/core';
import type { ComponentPropsWithRef, CSSProperties } from 'react';

export interface CircularProgressProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Current value. Omit for an indeterminate (spinning) ring. */
  value?: number;
  /** @default 100 */
  max?: number;
  /** Number of pixel blocks around the ring. @default 16 */
  segments?: number;
  /** Diameter: 32, 48 or 64px. @default 'md' */
  size?: PixelSize;
  /** @default 'accent' */
  tone?: PixelTone;
  /** Accessible label (or use aria-labelledby). */
  label?: string;
  /** Shows the percentage inside the ring. Fits `md` and `lg`. @default false */
  showValue?: boolean;
}

/** Ring of pixel blocks that light up clockwise. Without `value` a comet circles it. */
export function CircularProgress({
  value,
  max = 100,
  segments = 16,
  size = 'md',
  tone = 'accent',
  label,
  showValue = false,
  className,
  style,
  ...rest
}: CircularProgressProps) {
  const indeterminate = value === undefined;
  const ratio = indeterminate ? 0 : clamp(value / max, 0, 1);
  const lit = indeterminate ? 0 : litCells(value, max, segments);
  const percent = Math.round(ratio * 100);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : clamp(value, 0, max)}
      data-state={indeterminate ? 'indeterminate' : percent === 100 ? 'complete' : 'loading'}
      data-tone={tone}
      data-size={size}
      className={cx('pxl-circular-progress', className)}
      style={{ '--_segments': segments, ...style } as CSSProperties}
      {...rest}
    >
      {Array.from({ length: segments }, (_, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static, order-stable cells
          key={i}
          className="pxl-circular-progress__cell"
          data-lit={(!indeterminate && i < lit) || undefined}
          style={{ '--_i': i } as CSSProperties}
        />
      ))}
      {showValue && !indeterminate && (
        <span className="pxl-circular-progress__value" aria-hidden="true">
          {percent}%
        </span>
      )}
    </div>
  );
}
