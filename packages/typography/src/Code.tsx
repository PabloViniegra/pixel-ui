import { cx } from '@pablo-v/core';
import type { ComponentPropsWithRef } from 'react';

export interface CodeProps extends ComponentPropsWithRef<'code'> {}

/** Inline code in Geist Mono on a quiet fill. */
export function Code({ className, ...rest }: CodeProps) {
  return <code className={cx('pxl-code', className)} {...rest} />;
}
