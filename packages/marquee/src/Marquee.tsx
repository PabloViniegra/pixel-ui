import { cx } from '@pablo-v/core';
import type { ComponentPropsWithRef, CSSProperties } from 'react';

export interface MarqueeProps extends ComponentPropsWithRef<'div'> {
  /** Direction the content travels. @default 'left' */
  direction?: 'left' | 'right';
  /** Seconds for one full loop; higher is slower. @default 20 */
  duration?: number;
  /** Space between items and between repeats, as a `--pxl-space-*` step. @default 6 */
  gap?: 0 | 1 | 2 | 3 | 4 | 6 | 8;
  /** Pauses while hovered. It always pauses while focused or tapped. @default true */
  pauseOnHover?: boolean;
  /** Stops the loop, e.g. from your own pause button. Moving content that lasts over 5s needs one. @default false */
  paused?: boolean;
  /** Fades the content out at both edges. @default true */
  fade?: boolean;
}

/** Horizontal strip whose content scrolls in a seamless loop. Stops under reduced motion. */
export function Marquee({
  direction = 'left',
  duration = 20,
  gap = 6,
  pauseOnHover = true,
  paused = false,
  fade = true,
  className,
  style,
  children,
  ...rest
}: MarqueeProps) {
  return (
    <div
      className={cx('pxl-marquee', className)}
      data-direction={direction}
      data-gap={gap}
      data-pause-on-hover={pauseOnHover || undefined}
      data-paused={paused || undefined}
      data-fade={fade || undefined}
      style={{ '--_duration': `${duration}s`, ...style } as CSSProperties}
      // Focusable so keyboard and touch users can pause it, and scroll it under reduced motion.
      tabIndex={0}
      {...rest}
    >
      <div className="pxl-marquee__track">
        <div className="pxl-marquee__group">{children}</div>
        <div className="pxl-marquee__group" aria-hidden="true" inert>
          {children}
        </div>
      </div>
    </div>
  );
}
