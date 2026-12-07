import { cx } from '@pablo-v/core';
import type { ComponentPropsWithRef } from 'react';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export interface HeadingProps extends ComponentPropsWithRef<'h2'> {
  /** Rendered element, `h1`–`h6`. Pick it for the document outline, not for the look. @default 2 */
  level?: HeadingLevel;
  /** Visual size. Defaults from the level: 1 → 2xl, 2 → xl, 3 → lg, 4 → md, 5–6 → sm. */
  size?: HeadingSize;
  /** Sets the heading in Geist Pixel. Only applies at `lg` and above, where the pixel glyphs stay crisp. @default false */
  pixel?: boolean;
}

const sizeByLevel: Record<HeadingLevel, HeadingSize> = {
  1: '2xl',
  2: 'xl',
  3: 'lg',
  4: 'md',
  5: 'sm',
  6: 'sm',
};

/** Section heading whose look is independent of its level. */
export function Heading({ level = 2, size, pixel = false, className, ...rest }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag
      className={cx('pxl-heading', className)}
      data-size={size ?? sizeByLevel[level]}
      data-pixel={pixel || undefined}
      {...rest}
    />
  );
}
