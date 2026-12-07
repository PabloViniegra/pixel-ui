import { cx } from '@pablo-v/core';
import type { CSSProperties, ElementType } from 'react';
import type { LayoutProps, Space } from './types.js';

export interface GridProps extends LayoutProps {
  /** Fixed number of equal columns. Ignored when `minChildWidth` is set. @default 1 */
  columns?: number;
  /** Responsive mode: fits as many columns as possible, each at least this wide (any CSS length). */
  minChildWidth?: string;
  /** Gap between cells, as a `--pxl-space-*` step. @default 4 */
  gap?: Space;
}

/** CSS grid with equal columns, either a fixed count or as many as fit. */
export function Grid({
  as = 'div',
  columns = 1,
  minChildWidth,
  gap = 4,
  className,
  style,
  ...rest
}: GridProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      // `list-style: none` makes Safari drop list semantics unless the role is explicit.
      role={as === 'ul' || as === 'ol' ? 'list' : undefined}
      className={cx('pxl-grid', className)}
      data-gap={gap}
      data-auto={minChildWidth ? '' : undefined}
      style={
        {
          ...(minChildWidth ? { '--_min': minChildWidth } : { '--_cols': columns }),
          ...style,
        } as CSSProperties
      }
      {...rest}
    />
  );
}
