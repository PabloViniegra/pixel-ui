'use client';

import {
  type Align,
  cloneTrigger,
  cx,
  resolveElement,
  type Side,
  useControllableState,
  useDismiss,
  useFloating,
  useMergedRefs,
  usePresence,
} from '@pablo-v/core';
import {
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useRef,
} from 'react';

export interface HoverCardProps extends Omit<ComponentPropsWithRef<'div'>, 'content' | 'children'> {
  /** Preview shown on hover or keyboard focus. */
  content: ReactNode;
  /** Usually a link. Must accept a ref and focus/pointer handlers. */
  children: ReactElement;
  /** Open state. Controlled when given; pair it with `onOpenChange`. */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called when the user opens or closes it. */
  onOpenChange?: (open: boolean) => void;
  /** @default 'bottom' */
  side?: Side;
  /** @default 'center' */
  align?: Align;
  /** ms before opening on hover. @default 500 */
  openDelay?: number;
  /** ms before closing once the pointer leaves. @default 250 */
  closeDelay?: number;
}

/**
 * Rich preview of what a link points to, on hover or keyboard focus. Supplementary
 * only: touch users never see it, so the link target must hold the same information.
 */
export function HoverCard({
  content,
  children: childrenProp,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  side = 'bottom',
  align = 'center',
  openDelay = 500,
  closeDelay = 250,
  className,
  onPointerEnter,
  onPointerLeave,
  onBlur,
  ref,
  ...rest
}: HoverCardProps) {
  const children = resolveElement(childrenProp);
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const anchorRef = useRef<HTMLElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(floatingRef, ref);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();

  useFloating({ open, anchorRef, floatingRef, side, align, offset: 8 });
  useDismiss(open, () => setOpen(false), [anchorRef, floatingRef]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const mounted = usePresence(open, floatingRef);

  const describedBy =
    [(children.props as { 'aria-describedby'?: string })['aria-describedby'], open && id]
      .filter(Boolean)
      .join(' ') || undefined;

  const schedule = (next: boolean, wait: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), wait);
  };

  return (
    <>
      {cloneTrigger(children, {
        ref: anchorRef,
        'aria-describedby': describedBy,
        onPointerEnter: (event: PointerEvent) => {
          if (event.pointerType !== 'touch') schedule(true, openDelay);
        },
        onPointerLeave: () => schedule(false, closeDelay),
        onFocus: (event: FocusEvent) => {
          if ((event.target as HTMLElement).matches(':focus-visible')) schedule(true, 0);
        },
        onBlur: (event: FocusEvent) => {
          const to = event.relatedTarget as Node | null;
          // A null target means focus left the document or landed on plain text; pointer leave and outside clicks already close it.
          if (to && !floatingRef.current?.contains(to)) schedule(false, 0);
        },
      })}
      {mounted && (
        <div
          ref={mergedRef}
          id={id}
          popover="manual"
          data-closing={!open || undefined}
          className={cx('pxl-hover-card', className)}
          onPointerEnter={(event) => {
            onPointerEnter?.(event);
            clearTimeout(timer.current);
          }}
          onPointerLeave={(event) => {
            onPointerLeave?.(event);
            schedule(false, closeDelay);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            const to = event.relatedTarget as Node | null;
            if (to && !event.currentTarget.contains(to) && !anchorRef.current?.contains(to))
              schedule(false, 0);
          }}
          {...rest}
        >
          {content}
        </div>
      )}
    </>
  );
}
