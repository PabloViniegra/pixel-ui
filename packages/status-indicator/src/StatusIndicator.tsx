import { cx, type PixelTone } from '@pablo-v/core';
import type { ComponentPropsWithRef } from 'react';

export interface StatusIndicatorProps extends ComponentPropsWithRef<'span'> {
  /**
   * State to show. Each tone has its own shape (hollow square, square, circle, triangle, diamond),
   * so the status still reads without colour. @default 'neutral'
   */
  tone?: PixelTone;
  /** Breathes the shape while the state is ongoing (deploying, recording). @default false */
  pulse?: boolean;
  /** Announces changes of the label to screen readers (`role="status"`). @default false */
  live?: boolean;
}

/**
 * A status shape followed by its visible label. Without children, pass `aria-label`: the
 * indicator is then exposed as an image with that name.
 */
export function StatusIndicator({
  tone = 'neutral',
  pulse = false,
  live = false,
  className,
  children,
  ...rest
}: StatusIndicatorProps) {
  const labelled = children != null && children !== false && children !== '';
  return (
    <span
      role={live ? 'status' : labelled ? undefined : 'img'}
      className={cx('pxl-status-indicator', className)}
      data-tone={tone}
      {...rest}
    >
      <span
        className="pxl-status-indicator__shape"
        data-pulse={pulse || undefined}
        aria-hidden="true"
      />
      {labelled && <span className="pxl-status-indicator__label">{children}</span>}
    </span>
  );
}
