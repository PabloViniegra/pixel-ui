import { cx } from '@pablo-v/core';
import type { ElementType, HTMLAttributes, Ref } from 'react';

export type TextSize = 'xs' | 'sm' | 'md' | 'lg';
export type TextTone = 'default' | 'muted' | 'accent' | 'success' | 'warning' | 'danger';
export type TextWeight = 'regular' | 'medium' | 'semibold';

export interface TextProps extends HTMLAttributes<HTMLElement> {
  ref?: Ref<HTMLElement>;
  /** @default 'p' */
  as?: 'p' | 'span' | 'div' | 'strong' | 'em' | 'small';
  /** @default 'md' */
  size?: TextSize;
  /** @default 'default' */
  tone?: TextTone;
  /** @default 'regular' */
  weight?: TextWeight;
  /** Keeps the text on one line and ends it with an ellipsis. @default false */
  truncate?: boolean;
}

/** Body text on the type scale with semantic tones. */
export function Text({
  as = 'p',
  size = 'md',
  tone = 'default',
  weight = 'regular',
  truncate = false,
  className,
  ...rest
}: TextProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      className={cx('pxl-text', className)}
      data-size={size}
      data-tone={tone}
      data-weight={weight}
      data-truncate={truncate || undefined}
      {...rest}
    />
  );
}
