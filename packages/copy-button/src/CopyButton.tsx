'use client';

import { Button, type ButtonProps } from '@pablo-v/button';
import { cx } from '@pablo-v/core';
import { CheckIcon, CloseIcon, CopyIcon } from '@pablo-v/pixel-icons';
import { useEffect, useRef, useState } from 'react';

export interface CopyButtonProps
  extends Omit<ButtonProps, 'onClick' | 'iconStart' | 'iconEnd' | 'loading' | 'value' | 'onCopy'> {
  /** Text written to the clipboard. */
  value: string;
  /** Accessible name when the button has no visible label. @default 'Copy' */
  label?: string;
  /** Confirmation shown in place of the children and announced to screen readers after copying. @default 'Copied' */
  copiedLabel?: string;
  /** Shown and announced when the copy fails. @default 'Copy failed' */
  errorLabel?: string;
  /** How long the check mark or the error stays, in milliseconds. @default 2000 */
  timeout?: number;
  onCopy?: (value: string) => void;
  /** Called when the Clipboard API is missing (insecure context) or the write is refused. */
  onCopyError?: (error: unknown) => void;
}

/** Button that copies `value` to the clipboard and swaps its icon for a check, or a cross if the copy fails. Icon-only without children. */
export function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  errorLabel = 'Copy failed',
  timeout = 2000,
  onCopy,
  onCopyError,
  variant = 'secondary',
  className,
  children,
  ...rest
}: CopyButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const iconOnly = children == null;
  const copied = status === 'copied';
  const failed = status === 'error';

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Restarted on every copy, so a repeat click keeps the confirmation for the full timeout.
  function show(next: 'copied' | 'error') {
    setStatus(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus('idle'), timeout);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      show('copied');
      onCopy?.(value);
    } catch (error) {
      show('error');
      onCopyError?.(error);
    }
  }

  const icon = copied ? (
    <CheckIcon key="check" />
  ) : failed ? (
    <CloseIcon key="error" />
  ) : (
    <CopyIcon key="copy" />
  );

  return (
    <>
      <Button
        variant={variant}
        className={cx('pxl-copy-button', className)}
        data-copied={copied || undefined}
        data-error={failed || undefined}
        data-icon-only={iconOnly || undefined}
        aria-label={iconOnly ? label : undefined}
        iconStart={icon}
        onClick={copy}
        {...rest}
      >
        {!iconOnly && (
          <span className="pxl-copy-button__labels">
            <span className="pxl-copy-button__idle">{children}</span>
            <span className="pxl-copy-button__done" aria-hidden="true">
              {copiedLabel}
            </span>
            <span className="pxl-copy-button__error" aria-hidden="true">
              {errorLabel}
            </span>
          </span>
        )}
      </Button>
      <span role="status" className="pxl-visually-hidden">
        {copied ? copiedLabel : failed ? errorLabel : ''}
      </span>
    </>
  );
}
