import { cx } from '@pablo-v/core';
import type { ElementType } from 'react';
import type { LayoutProps, Space } from './types.js';

export type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
export type StackJustify = 'start' | 'center' | 'end' | 'between';

export interface StackProps extends LayoutProps {
  /** @default 'column' */
  direction?: 'row' | 'column';
  /** Gap between children, as a `--pxl-space-*` step. @default 4 */
  gap?: Space;
  /** Cross-axis alignment. @default 'stretch' */
  align?: StackAlign;
  /** Main-axis distribution. @default 'start' */
  justify?: StackJustify;
  /** Lets children wrap onto new lines. @default false */
  wrap?: boolean;
}

/** Flex row or column with gaps from the spacing scale. */
export function Stack({
  as = 'div',
  direction = 'column',
  gap = 4,
  align = 'stretch',
  justify = 'start',
  wrap = false,
  className,
  ...rest
}: StackProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      // `list-style: none` makes Safari drop list semantics unless the role is explicit.
      role={as === 'ul' || as === 'ol' ? 'list' : undefined}
      className={cx('pxl-stack', className)}
      data-direction={direction}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap || undefined}
      {...rest}
    />
  );
}
