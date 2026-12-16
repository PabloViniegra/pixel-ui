'use client';

import { cx, useControllableState } from '@pablo-v/core';
import { PauseIcon, PlayIcon } from '@pablo-v/pixel-icons';
import type { ComponentPropsWithRef, CSSProperties } from 'react';

export interface MarqueeProps extends ComponentPropsWithRef<'div'> {
  /** Direction the content travels. @default 'left' */
  direction?: 'left' | 'right';
  /** Seconds for one full loop; higher is slower. @default 20 */
  duration?: number;
  /** Space between items and between repeats, as a `--pxl-space-*` step. @default 6 */
  gap?: 0 | 1 | 2 | 3 | 4 | 6 | 8;
  /** Pauses while hovered. It always pauses while the strip is focused or tapped. @default true */
  pauseOnHover?: boolean;
  /** Stops the loop (controlled). */
  paused?: boolean;
  /** Initial paused state when uncontrolled. @default false */
  defaultPaused?: boolean;
  /** Called when the pause button is pressed. */
  onPausedChange?: (paused: boolean) => void;
  /**
   * Shows a pause/play button at the end. Moving content that lasts over 5s needs one (WCAG
   * 2.2.2); turn it off only if you render your own control wired to `paused`. @default true
   */
  controls?: boolean;
  /** Name of the button while moving. @default 'Pause animation' */
  pauseLabel?: string;
  /** Name of the button while paused. @default 'Play animation' */
  playLabel?: string;
  /** Fades the content out at both edges. @default true */
  fade?: boolean;
}

/** Horizontal strip whose content scrolls in a seamless loop. Stops under reduced motion. */
export function Marquee({
  direction = 'left',
  duration = 20,
  gap = 6,
  pauseOnHover = true,
  paused: pausedProp,
  defaultPaused = false,
  onPausedChange,
  controls = true,
  pauseLabel = 'Pause animation',
  playLabel = 'Play animation',
  fade = true,
  className,
  style,
  children,
  ...rest
}: MarqueeProps) {
  const [paused, setPaused] = useControllableState({
    value: pausedProp,
    defaultValue: defaultPaused,
    onChange: onPausedChange,
  });
  return (
    <div
      className={cx('pxl-marquee', className)}
      data-direction={direction}
      data-gap={gap}
      data-pause-on-hover={pauseOnHover || undefined}
      data-paused={paused || undefined}
      data-fade={fade || undefined}
      style={{ '--_duration': `${duration}s`, ...style } as CSSProperties}
      {...rest}
    >
      <div
        className="pxl-marquee__viewport"
        // Focusable so keyboard and touch users can pause it, and scroll it under reduced motion.
        tabIndex={0}
      >
        <div className="pxl-marquee__track">
          <div className="pxl-marquee__group">{children}</div>
          <div className="pxl-marquee__group" aria-hidden="true" inert>
            {children}
          </div>
        </div>
      </div>
      {controls && (
        <button
          type="button"
          className="pxl-marquee__control"
          aria-label={paused ? playLabel : pauseLabel}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
      )}
    </div>
  );
}
