'use client';

import { cx, useLinkClick } from '@pablo-v/core';
import type { ComponentPropsWithRef } from 'react';

export interface CardProps extends ComponentPropsWithRef<'div'> {
  /**
   * Raises the card on hover and focus.
   * @deprecated Put a `CardLink` inside instead: it gives the card the same
   * styles plus a real link and a pointer cursor.
   */
  interactive?: boolean;
  /** Draws the border in the accent colour. */
  highlight?: boolean;
}

/** Bordered container. Compose with the header, title, description, content and footer parts. */
export function Card({ interactive = false, highlight = false, className, ...rest }: CardProps) {
  return (
    <div
      className={cx('pxl-card', className)}
      data-interactive={interactive || undefined}
      data-highlight={highlight || undefined}
      {...rest}
    />
  );
}

export function CardHeader({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div className={cx('pxl-card__header', className)} {...rest} />;
}

export interface CardTitleProps extends ComponentPropsWithRef<'h3'> {
  /** Heading element, `h2`–`h6`, to fit the page outline; the look stays the same. @default 3 */
  level?: 2 | 3 | 4 | 5 | 6;
  /** Sets the title in Geist Pixel. Keep it for a single featured card per view. */
  pixel?: boolean;
}

export function CardTitle({ level = 3, pixel = false, className, ...rest }: CardTitleProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag className={cx('pxl-card__title', className)} data-pixel={pixel || undefined} {...rest} />
  );
}

/**
 * Makes the whole card clickable. Navigates client-side inside a `RouterProvider`; for a
 * framework link component, add the `pxl-card__link` class to it instead.
 */
export function CardLink({ className, onClick, ...rest }: ComponentPropsWithRef<'a'>) {
  const handleClick = useLinkClick(onClick);
  return <a className={cx('pxl-card__link', className)} onClick={handleClick} {...rest} />;
}

export function CardDescription({ className, ...rest }: ComponentPropsWithRef<'p'>) {
  return <p className={cx('pxl-card__description', className)} {...rest} />;
}

export function CardContent({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div className={cx('pxl-card__content', className)} {...rest} />;
}

export function CardFooter({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div className={cx('pxl-card__footer', className)} {...rest} />;
}
