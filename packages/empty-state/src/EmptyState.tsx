import { cx } from '@pablo-v/core';
import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface EmptyStateProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  /** Decorative icon or illustration shown in a pixel tile above the title. */
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Level of the title heading. @default 3 */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Draws a dashed frame around the empty region. @default false */
  bordered?: boolean;
  /** Actions such as buttons or links, rendered under the description. */
  children?: ReactNode;
}

/** Placeholder for a region with no content yet, with an optional next step. */
export function EmptyState({
  icon,
  title,
  description,
  headingLevel = 3,
  bordered = false,
  className,
  children,
  ...rest
}: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div
      className={cx('pxl-empty-state', className)}
      data-bordered={bordered || undefined}
      {...rest}
    >
      {icon && (
        <div className="pxl-empty-state__icon" aria-hidden="true">
          {icon}
        </div>
      )}
      <Heading className="pxl-empty-state__title">{title}</Heading>
      {description && <p className="pxl-empty-state__description">{description}</p>}
      {children && <div className="pxl-empty-state__actions">{children}</div>}
    </div>
  );
}
