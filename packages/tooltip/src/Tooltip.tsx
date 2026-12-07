'use client';

import {
  type Align,
  cloneTrigger,
  cx,
  resolveElement,
  type Side,
  useDismiss,
  useFloating,
  useMergedRefs,
} from '@pablo-v/core';
import {
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

const HOVER_GRACE_MS = 120;
const WARM_MS = 300;

// Shared across tooltips: once one is showing, scanning to the next skips the delay.
let openTooltips = 0;
let lastClosedAt = -Infinity;
const isWarm = () => openTooltips > 0 || performance.now() - lastClosedAt < WARM_MS;

export interface TooltipProps extends Omit<ComponentPropsWithRef<'div'>, 'content' | 'children'> {
  /** Short hint text. Not for interactive content; use `Popover` instead. */
  content: ReactNode;
  /** The element the tooltip describes. Must accept a ref and focus/pointer handlers. */
  children: ReactElement;
  /** @default 'top' */
  side?: Side;
  /** @default 'center' */
  align?: Align;
  /** Hover delay in ms. Keyboard focus shows it at once. @default 400 */
  delay?: number;
}

/**
 * Short, non-interactive hint on hover or keyboard focus. Not shown for touch:
 * anything a touch user needs must not live only in a tooltip.
 */
export function Tooltip({
  content,
  children: childrenProp,
  side = 'top',
  align = 'center',
  delay = 400,
  className,
  ref,
  ...rest
}: TooltipProps) {
  const children = resolveElement(childrenProp);
  const [open, setOpen] = useState(false);
  const [instant, setInstant] = useState(false);
  const anchorRef = useRef<HTMLElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(floatingRef, ref);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();

  useFloating({ open, anchorRef, floatingRef, side, align, offset: 6 });
  useDismiss(open, () => setOpen(false), [anchorRef, floatingRef]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    openTooltips++;
    return () => {
      openTooltips--;
      lastClosedAt = performance.now();
    };
  }, [open]);

  const describedBy =
    [(children.props as { 'aria-describedby'?: string })['aria-describedby'], open && id]
      .filter(Boolean)
      .join(' ') || undefined;

  const show = (wait: number) => {
    clearTimeout(timer.current);
    const warm = isWarm();
    setInstant(warm);
    timer.current = setTimeout(() => setOpen(true), warm ? 0 : wait);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };
  // WCAG 1.4.13: leave time to move the pointer onto the tooltip without it closing.
  const hideSoon = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), HOVER_GRACE_MS);
  };

  return (
    <>
      {cloneTrigger(children, {
        ref: anchorRef,
        'aria-describedby': describedBy,
        onPointerEnter: (event: PointerEvent) => {
          if (event.pointerType !== 'touch') show(delay);
        },
        onPointerLeave: hideSoon,
        onFocus: (event: FocusEvent) => {
          if ((event.target as HTMLElement).matches(':focus-visible')) show(0);
        },
        onBlur: hide,
      })}
      {open && (
        <div
          ref={mergedRef}
          id={id}
          role="tooltip"
          popover="manual"
          data-instant={instant || undefined}
          className={cx('pxl-tooltip', className)}
          onPointerEnter={() => clearTimeout(timer.current)}
          onPointerLeave={hideSoon}
          {...rest}
        >
          {content}
        </div>
      )}
    </>
  );
}
