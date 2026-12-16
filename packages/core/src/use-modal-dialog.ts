import type { KeyboardEvent, MouseEvent, PointerEvent, RefObject, SyntheticEvent } from 'react';
import { useRef } from 'react';
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout-effect.js';

export interface ModalDialogProps {
  ref: RefObject<HTMLDialogElement | null>;
  onKeyDown: (event: KeyboardEvent<HTMLDialogElement>) => void;
  onCancel: (event: SyntheticEvent<HTMLDialogElement>) => void;
  onClose: (event: SyntheticEvent<HTMLDialogElement>) => void;
  onPointerDown: (event: PointerEvent<HTMLDialogElement>) => void;
  onClick: (event: MouseEvent<HTMLDialogElement>) => void;
}

type DialogHandlers = Partial<Omit<ModalDialogProps, 'ref' | 'onClose'>> & {
  onClose?: (event: SyntheticEvent<HTMLDialogElement>) => void;
};

/**
 * Syncs a native `<dialog>` with `open` and routes Escape and backdrop presses to `setOpen`.
 * Pass the caller's own handlers as `own`: they run first, and spreading the result after
 * them keeps the dialog's dismissal logic.
 */
export function useModalDialog(
  open: boolean,
  setOpen: (open: boolean) => void,
  dismissible = true,
  own: DialogHandlers = {},
): ModalDialogProps {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);

  useIsomorphicLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return {
    ref,
    // A cancelled keydown stops the close request before `cancel` fires.
    onKeyDown: (event) => {
      own.onKeyDown?.(event);
      if (!dismissible && event.key === 'Escape' && isOwn(event)) event.preventDefault();
    },
    onCancel: (event) => {
      own.onCancel?.(event);
      if (!isOwn(event)) return;
      event.preventDefault();
      if (dismissible) setOpen(false);
    },
    // Chrome skips the cancelable `cancel` on a repeated Escape and closes directly.
    onClose: (event) => {
      own.onClose?.(event);
      if (!open || !isOwn(event)) return;
      if (dismissible) setOpen(false);
      else ref.current?.showModal();
    },
    // Only a press that starts and ends on the backdrop closes: dragging a
    // text selection out of the panel must not.
    onPointerDown: (event) => {
      own.onPointerDown?.(event);
      pressedBackdrop.current = event.target === event.currentTarget;
    },
    onClick: (event) => {
      own.onClick?.(event);
      if (dismissible && pressedBackdrop.current && event.target === event.currentTarget)
        setOpen(false);
      pressedBackdrop.current = false;
    },
  };
}

// React propagates `cancel` and `close` through the component tree, so a nested
// dialog's Escape would also reach (and close) every dialog around it.
function isOwn(event: SyntheticEvent<HTMLDialogElement>) {
  return (event.target as Element).closest('dialog') === event.currentTarget;
}
