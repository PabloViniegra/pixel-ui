import { cx } from '@pablo-v/core';
import type { ComponentPropsWithRef } from 'react';

export interface ButtonGroupProps extends ComponentPropsWithRef<'div'> {
  /** @default 'horizontal' */
  orientation?: 'horizontal' | 'vertical';
  /** Joins the buttons into one block with shared edges. Set `false` to space them apart. @default true */
  attached?: boolean;
}

/** Groups related buttons under `role="group"`. Give it an `aria-label`. */
export function ButtonGroup({
  orientation = 'horizontal',
  attached = true,
  className,
  ...rest
}: ButtonGroupProps) {
  return (
    <div
      role="group"
      className={cx('pxl-button-group', className)}
      data-orientation={orientation}
      data-attached={attached || undefined}
      {...rest}
    />
  );
}
