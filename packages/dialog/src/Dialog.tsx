'use client';

import {
  cloneTrigger,
  cx,
  type PixelSize,
  useControllableState,
  useMergedRefs,
  useModalDialog,
  usePresence,
} from '@pablo-v/core';
import { CloseIcon } from '@pablo-v/pixel-icons';
import {
  type ComponentPropsWithRef,
  createContext,
  type ReactElement,
  type ReactNode,
  use,
  useId,
} from 'react';

const DialogContext = createContext<(() => void) | null>(null);

export interface DialogProps
  extends Omit<ComponentPropsWithRef<'dialog'>, 'open' | 'title' | 'onClose' | 'onCancel'> {
  /** Open state. Controlled when given; pair it with `onOpenChange`. */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called when the user opens or closes it. */
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the dialog on click. Optional when `open` is controlled. */
  trigger?: ReactElement;
  /** Heading and accessible name of the dialog. */
  title: ReactNode;
  /** Supporting text under the title, linked with `aria-describedby`. */
  description?: ReactNode;
  /** Actions row, right-aligned. Wrap a button in `DialogClose` to close on click. */
  footer?: ReactNode;
  /** @default 'md' */
  size?: PixelSize;
  /** Escape, the backdrop and the close button dismiss it. @default true */
  dismissible?: boolean;
  /** Accessible name of the close button. @default 'Close' */
  closeLabel?: string;
}

/**
 * Modal dialog on the native `<dialog>`: focus trap, top layer, inert page and
 * Escape come from the browser. Content mounts only while open.
 */
export function Dialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger,
  title,
  description,
  footer,
  size = 'md',
  dismissible = true,
  closeLabel = 'Close',
  className,
  children,
  ref,
  ...rest
}: DialogProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const dialogProps = useModalDialog(open, setOpen, dismissible, rest);
  const mergedRef = useMergedRefs(dialogProps.ref, ref);
  const id = useId();
  const close = () => setOpen(false);
  const mounted = usePresence(open, dialogProps.ref);

  return (
    <>
      {trigger &&
        cloneTrigger(trigger, { onClick: () => setOpen(true), 'aria-haspopup': 'dialog' })}
      <dialog
        className={cx('pxl-dialog', className)}
        data-size={size}
        aria-labelledby={`${id}-title`}
        aria-describedby={description != null ? `${id}-desc` : undefined}
        {...rest}
        {...dialogProps}
        ref={mergedRef}
      >
        {mounted && (
          <DialogContext value={close}>
            <div className="pxl-dialog__panel">
              <header className="pxl-dialog__header">
                <h2 id={`${id}-title`} className="pxl-dialog__title">
                  {title}
                </h2>
                {description != null && (
                  <p id={`${id}-desc`} className="pxl-dialog__description">
                    {description}
                  </p>
                )}
              </header>
              {children != null && <div className="pxl-dialog__body">{children}</div>}
              {footer != null && <footer className="pxl-dialog__footer">{footer}</footer>}
              {dismissible && (
                <button
                  type="button"
                  className="pxl-dialog__close"
                  aria-label={closeLabel}
                  onClick={close}
                >
                  <CloseIcon />
                </button>
              )}
            </div>
          </DialogContext>
        )}
      </dialog>
    </>
  );
}

/** Makes its child close the surrounding `Dialog` when clicked. */
export function DialogClose({ children }: { children: ReactElement }) {
  const close = use(DialogContext);
  return cloneTrigger(children, { onClick: () => close?.() });
}
