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
  useIsomorphicLayoutEffect,
  useMergedRefs,
  usePresence,
} from '@pablo-v/core';
import { type ComponentPropsWithRef, type ReactElement, useId, useRef } from 'react';

export interface PopoverProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  /** Element that toggles the popover on click. */
  trigger: ReactElement;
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
  /** Accessible name of the panel. Without it, the trigger names the panel. */
  label?: string;
}

/**
 * Non-modal panel anchored to its trigger. It renders right after the trigger
 * in the DOM, so Tab flows from the trigger into the panel without a focus trap,
 * and closes once focus moves past it.
 */
export function Popover({
  trigger: triggerProp,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  side = 'bottom',
  align = 'center',
  label,
  className,
  children,
  onBlur,
  ref,
  ...rest
}: PopoverProps) {
  const trigger = resolveElement(triggerProp);
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const anchorRef = useRef<HTMLElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(floatingRef, ref);
  const id = useId();
  const triggerId = (trigger.props as { id?: string }).id ?? `${id}-trigger`;

  useFloating({ open, anchorRef, floatingRef, side, align });
  useDismiss(open, () => {
    setOpen(false);
    if (floatingRef.current?.contains(document.activeElement)) anchorRef.current?.focus();
  }, [anchorRef, floatingRef]);
  useIsomorphicLayoutEffect(() => {
    if (open) floatingRef.current?.focus({ preventScroll: true });
  }, [open]);

  const mounted = usePresence(open, floatingRef);

  return (
    <>
      {cloneTrigger(trigger, {
        ref: anchorRef,
        id: triggerId,
        onClick: () => setOpen(!open),
        'aria-expanded': open,
        'aria-controls': open ? id : undefined,
        'aria-haspopup': 'dialog',
      })}
      {mounted && (
        <div
          ref={mergedRef}
          id={id}
          role="dialog"
          aria-label={label}
          aria-labelledby={label ? undefined : triggerId}
          tabIndex={-1}
          popover="manual"
          data-closing={!open || undefined}
          inert={!open || undefined}
          className={cx('pxl-popover', className)}
          onBlur={(event) => {
            onBlur?.(event);
            // Tabbing past the last control leaves it open over content the user moved on to.
            const to = event.relatedTarget as Node | null;
            if (to && !event.currentTarget.contains(to) && !anchorRef.current?.contains(to))
              setOpen(false);
          }}
          {...rest}
        >
          {children}
        </div>
      )}
    </>
  );
}
