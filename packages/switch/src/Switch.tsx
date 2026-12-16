'use client';

import { cx, type PixelSize, useControllableState, useFormReset } from '@pablo-v/core';
import { useFieldControl } from '@pablo-v/field';
import { type ComponentPropsWithRef, type MouseEvent, type ReactNode, useId } from 'react';

export interface SwitchProps
  extends Omit<
    ComponentPropsWithRef<'button'>,
    'onChange' | 'value' | 'defaultValue' | 'children'
  > {
  /** Controlled state. */
  checked?: boolean;
  /** Initial state when uncontrolled. @default false */
  defaultChecked?: boolean;
  /** Called with the new state when toggled. */
  onCheckedChange?: (checked: boolean) => void;
  /** Visible label rendered next to the switch. */
  label?: ReactNode;
  /** @default 'md' */
  size?: Exclude<PixelSize, 'lg'>;
  /** Shows the error style. Inside a `Field` with `error` this is automatic. */
  invalid?: boolean;
  /** Announced as required. It doesn't block submission: use a Checkbox for "must accept". */
  required?: boolean;
  /** Submits `value` under this name while on, like a checkbox. */
  name?: string;
  /** Submitted while on. @default 'on' */
  value?: string;
}

/** `<button role="switch">` toggle, controlled or uncontrolled, with an optional label. */
export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  label,
  size = 'md',
  invalid,
  name,
  value = 'on',
  className,
  onClick,
  ...rest
}: SwitchProps) {
  const [on, setOn, reset] = useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });
  const { id, disabled, required, ...props } = useFieldControl(rest, invalid);
  const resetRef = useFormReset(reset);
  const autoId = useId();
  const switchId = id ?? autoId;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) setOn(!on);
  };

  const control = (
    <button
      type="button"
      role="switch"
      id={switchId}
      aria-checked={on}
      data-state={on ? 'on' : 'off'}
      data-size={size}
      data-invalid={props['aria-invalid'] ? true : undefined}
      disabled={disabled}
      aria-required={required || undefined}
      className={cx('pxl-switch', className)}
      onClick={handleClick}
      {...props}
    >
      <span className="pxl-switch__fill" aria-hidden="true" />
      <span className="pxl-switch__thumb" aria-hidden="true" />
    </button>
  );
  // Always rendered: it also anchors the form reset listener.
  const input = (
    <input
      ref={resetRef}
      type="hidden"
      form={props.form}
      name={on ? name : undefined}
      value={value}
      disabled={disabled}
    />
  );

  if (label == null)
    return (
      <>
        {control}
        {input}
      </>
    );

  return (
    <span className="pxl-switch-field" data-disabled={disabled || undefined}>
      {control}
      {input}
      <label htmlFor={switchId} className="pxl-switch-field__label">
        {label}
      </label>
    </span>
  );
}
