'use client';

import { cx, type PixelSize } from '@pablo-v/core';
import { CloseIcon } from '@pablo-v/pixel-icons';
import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface ChipProps extends Omit<ComponentPropsWithRef<'span'>, 'onClick'> {
  /** @default 'md' */
  size?: Exclude<PixelSize, 'lg'>;
  /** Node shown before the label. */
  icon?: ReactNode;
  /**
   * Makes the chip a toggle button (`aria-pressed`). Leave undefined for a
   * static chip.
   */
  selected?: boolean;
  /** Called with the new state when a toggle chip is pressed. */
  onSelectedChange?: (selected: boolean) => void;
  /** Shows a remove button that calls it. Backspace and Delete on the chip call it too. */
  onRemove?: () => void;
  /** Accessible name of the remove button. @default 'Remove' + the chip text */
  removeLabel?: string;
  /** Blocks toggling and removing. */
  disabled?: boolean;
}

/** Compact pill for filters, tags and selected values. */
export function Chip({
  size = 'md',
  icon,
  selected,
  onSelectedChange,
  onRemove,
  removeLabel,
  disabled = false,
  className,
  children,
  onKeyDown,
  ...rest
}: ChipProps) {
  const toggle = selected !== undefined;
  const label = typeof children === 'string' ? children : undefined;

  const remove = (chip: HTMLElement) => {
    // The chip is about to unmount; hand focus to a neighbour instead of dropping it on <body>.
    if (chip.contains(document.activeElement)) {
      const sibling = (el: Element | null, next: boolean) => {
        while (el && !el.classList.contains('pxl-chip'))
          el = next ? el.nextElementSibling : el.previousElementSibling;
        return el?.querySelector<HTMLElement>('button:not(:disabled)');
      };
      (
        sibling(chip.nextElementSibling, true) ?? sibling(chip.previousElementSibling, false)
      )?.focus();
    }
    onRemove?.();
  };
  const content = (
    <>
      {icon != null && (
        <span className="pxl-chip__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="pxl-chip__label" title={label}>
        {children}
      </span>
    </>
  );

  return (
    <span
      className={cx('pxl-chip', className)}
      data-size={size}
      data-selected={selected || undefined}
      data-disabled={disabled || undefined}
      data-removable={onRemove ? true : undefined}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || !onRemove || disabled) return;
        if (event.key === 'Backspace' || event.key === 'Delete') {
          event.preventDefault();
          remove(event.currentTarget);
        }
      }}
      {...rest}
    >
      {toggle ? (
        <button
          type="button"
          className="pxl-chip__toggle"
          aria-pressed={selected}
          disabled={disabled}
          onClick={() => onSelectedChange?.(!selected)}
        >
          {content}
        </button>
      ) : (
        content
      )}
      {onRemove && (
        <button
          type="button"
          className="pxl-chip__remove"
          aria-label={removeLabel ?? (label ? `Remove ${label}` : 'Remove')}
          disabled={disabled}
          onClick={(event) => remove(event.currentTarget.parentElement as HTMLElement)}
        >
          <CloseIcon size={12} />
        </button>
      )}
    </span>
  );
}
