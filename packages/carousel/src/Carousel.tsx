'use client';

import { Button } from '@pablo-v/button';
import { cx, useControllableState, usePrefersReducedMotion } from '@pablo-v/core';
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from '@pablo-v/pixel-icons';
import {
  Children,
  type ComponentPropsWithRef,
  type CSSProperties,
  type FocusEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

export interface CarouselProps extends Omit<ComponentPropsWithRef<'section'>, 'defaultValue'> {
  /** One child per slide. */
  children: ReactNode;
  /** Index of the slide in view (controlled). */
  value?: number;
  /** Initial slide when uncontrolled. @default 0 */
  defaultValue?: number;
  /** Called when the slide changes: buttons, picker, swipe, keyboard scroll or rotation. */
  onValueChange?: (value: number) => void;
  /** Wrap from the last slide to the first and back. @default false */
  loop?: boolean;
  /**
   * Rotate slides every this many ms. Pauses while hovered; focus inside stops it until the user
   * presses play. Starts paused under reduced motion.
   */
  autoplay?: number;
  /** Show the slide picker. @default true */
  indicators?: boolean;
  previousLabel?: string;
  nextLabel?: string;
  playLabel?: string;
  pauseLabel?: string;
  /** Name of the slide picker group. */
  indicatorsLabel?: string;
  /** Accessible name of each slide and its picker button. */
  slideLabel?: (index: number, total: number) => string;
}

const SETTLE_MS = 120;

export function Carousel({
  children,
  value: valueProp,
  defaultValue = 0,
  onValueChange,
  loop = false,
  autoplay,
  indicators = true,
  previousLabel = 'Previous slide',
  nextLabel = 'Next slide',
  playLabel = 'Start slide rotation',
  pauseLabel = 'Stop slide rotation',
  indicatorsLabel = 'Choose slide',
  slideLabel = (index, total) => `${index + 1} of ${total}`,
  className,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...rest
}: CarouselProps) {
  const slides = Children.toArray(children);
  const total = slides.length;
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const current = Math.min(Math.max(value, 0), Math.max(total - 1, 0));
  const track = useRef<HTMLDivElement>(null);
  const rotationButton = useRef<HTMLButtonElement>(null);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const scrolled = useRef(false);
  const [scrollRequest, setScrollRequest] = useState(0);

  const reducedMotion = usePrefersReducedMotion();
  // null until the user presses play or pause; until then reduced motion decides.
  const [pausedByUser, setPausedByUser] = useState<boolean | null>(null);
  const paused = pausedByUser ?? reducedMotion;
  const [hovered, setHovered] = useState(false);
  const rotating = autoplay !== undefined && total > 1 && !paused && !hovered;

  const go = (index: number) => {
    if (total === 0) return;
    setValue(loop ? (index + total) % total : Math.min(Math.max(index, 0), total - 1));
  };

  // Bring the current slide into view; the track's CSS scroll-behavior decides smooth or instant.
  // biome-ignore lint/correctness/useExhaustiveDependencies: a controlled scroll request can leave current unchanged
  useEffect(() => {
    clearTimeout(settle.current);
    const el = track.current;
    const slide = el?.children[current];
    if (!el || !slide) return;
    const delta = slide.getBoundingClientRect().left - el.getBoundingClientRect().left;
    const behavior = scrolled.current ? undefined : 'instant';
    scrolled.current = true;
    if (Math.abs(delta) >= 1) el.scrollTo({ left: el.scrollLeft + delta, behavior });
  }, [current, scrollRequest]);

  useEffect(() => {
    if (!rotating) return;
    const id = setTimeout(() => setValue(current + 1 < total ? current + 1 : 0), autoplay);
    return () => clearTimeout(id);
  }, [rotating, autoplay, current, total, setValue]);

  useEffect(() => () => clearTimeout(settle.current), []);

  // Swipes and keyboard scrolling move the track directly; adopt the slide it settles on.
  const syncFromScroll = () => {
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const el = track.current;
      if (!el || el.clientWidth === 0) return;
      const left = el.getBoundingClientRect().left;
      let nearest = current;
      let best = Number.POSITIVE_INFINITY;
      Array.from(el.children).forEach((slide, index) => {
        const distance = Math.abs(slide.getBoundingClientRect().left - left);
        if (distance < best) {
          best = distance;
          nearest = index;
        }
      });
      if (nearest !== current) {
        setValue(nearest);
        if (valueProp !== undefined) setScrollRequest((request) => request + 1);
      }
    }, SETTLE_MS);
  };

  const atStart = !loop && current === 0;
  const atEnd = !loop && current === total - 1;

  return (
    <section
      aria-roledescription="carousel"
      className={cx('pxl-carousel', className)}
      data-rotating={rotating || undefined}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true);
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event) => {
        setHovered(false);
        onPointerLeave?.(event);
      }}
      onFocus={(event: FocusEvent<HTMLElement>) => {
        // Rotation stays stopped after focus leaves (WAI-ARIA carousel); only play restarts it.
        const entering = !event.currentTarget.contains(event.relatedTarget);
        // A mouse press focuses the rotation button before its click, which then decides alone.
        const onRotationButton = event.target === rotationButton.current;
        if (entering && !onRotationButton && autoplay !== undefined && !paused)
          setPausedByUser(true);
        onFocus?.(event);
      }}
      onBlur={onBlur}
      {...rest}
    >
      <div
        ref={track}
        className="pxl-carousel__track"
        aria-live={rotating ? 'off' : 'polite'}
        // Focusable so arrow keys scroll the track when the slide has no controls of its own.
        tabIndex={0}
        onScroll={syncFromScroll}
      >
        {slides.map((slide, index) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: slides are positional
            key={index}
            role="group"
            aria-roledescription="slide"
            aria-label={slideLabel(index, total)}
            className="pxl-carousel__slide"
            data-state={index === current ? 'active' : 'inactive'}
            inert={index !== current}
          >
            {slide}
          </div>
        ))}
      </div>
      {total > 1 && (
        <div className="pxl-carousel__controls">
          {autoplay !== undefined && (
            <Button
              ref={rotationButton}
              variant="ghost"
              size="sm"
              aria-label={paused ? playLabel : pauseLabel}
              onClick={() => setPausedByUser(!paused)}
            >
              {paused ? <PlayIcon /> : <PauseIcon />}
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            className="pxl-carousel__step"
            aria-label={previousLabel}
            disabled={atStart}
            onClick={() => go(current - 1)}
          >
            <ChevronLeftIcon />
          </Button>
          {indicators && (
            <div
              role="group"
              aria-label={indicatorsLabel}
              className="pxl-carousel__indicators"
              style={{ '--_autoplay': `${autoplay ?? 0}ms` } as CSSProperties}
            >
              {slides.map((_, index) => (
                <button
                  // biome-ignore lint/suspicious/noArrayIndexKey: slides are positional
                  key={index}
                  type="button"
                  className="pxl-carousel__indicator"
                  aria-label={slideLabel(index, total)}
                  aria-current={index === current || undefined}
                  onClick={() => go(index)}
                />
              ))}
            </div>
          )}
          <Button
            variant="secondary"
            size="sm"
            className="pxl-carousel__step"
            aria-label={nextLabel}
            disabled={atEnd}
            onClick={() => go(current + 1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
      )}
    </section>
  );
}
