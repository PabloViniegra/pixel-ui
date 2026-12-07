import { cx } from '@pablo-v/core';
import type { ElementType } from 'react';
import type { LayoutProps } from './types.js';

export type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ContainerProps extends LayoutProps {
  /** Maximum width: 640, 768, 1024 or 1280px, or `full` for no limit. @default 'lg' */
  size?: ContainerSize;
}

/** Centred, width-capped column with responsive side padding. */
export function Container({ as = 'div', size = 'lg', className, ...rest }: ContainerProps) {
  const Tag = as as ElementType;
  return <Tag className={cx('pxl-container', className)} data-size={size} {...rest} />;
}
