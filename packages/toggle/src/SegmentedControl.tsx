'use client';

import {
  cx,
  isRtl,
  nextIndex,
  type PixelSize,
  useControllableState,
  useFormReset,
  useIsomorphicLayoutEffect,
  useMergedRefs,
} from '@pablo-v/core';
import { useFieldControl, useFieldLabelId } from '@pablo-v/field';
import {
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useRef,
  useState,
} from 'react';

export interface SegmentedControlOption {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps
  extends Omit<ComponentPropsWithRef<'div'>, 'defaultValue' | 'onChange'> {
  /** Segments in order, each with a value, label and optional icon. */
  options: SegmentedControlOption[];
  /** Selected value. Controlled when given. */
  value?: string;
  /** Initial value when uncontrolled. Defaults to the first enabled option. */
  defaultValue?: string;
  /** Called with the newly selected value. */
  onValueChange?: (value: string) => void;
  /** @default 'md' */
  size?: PixelSize;
  /** Stretches the segments to fill the container. */
  fullWidth?: boolean;
  /** Submits the selected value under this name. */
  name?: string;
  /** Blocks every segment and leaves the value out of the form. Inside a disabled `Field` this is automatic. */
  disabled?: boolean;
}

/**
 * Exclusive choice between a few options (`radiogroup`). Arrow keys move and
 * select; the selected segment's surface slides between options.
 */
export function SegmentedControl({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  size = 'md',
  fullWidth = false,
  name,
  disabled: disabledProp,
  className,
  onKeyDown,
  ref,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  ...rest
}: SegmentedControlProps) {
  const [value, setValue, reset] = useControllableState({
    value: valueProp,
    defaultValue: defaultValue ?? options.find((o) => !o.disabled)?.value ?? '',
    onChange: onValueChange,
  });
  const listRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(listRef, ref);
  const resetRef = useFormReset(reset);
  const field = useFieldControl({
    'aria-describedby': describedBy,
    'aria-invalid': undefined as boolean | undefined,
    disabled: disabledProp,
  });
  const disabled = field.disabled ?? false;
  const fieldLabelId = useFieldLabelId();
  const [indicator, setIndicator] = useState<CSSProperties>();
  const selected = options.findIndex((o) => o.value === value);
  const tabStop =
    selected >= 0 && !options[selected]?.disabled
      ? selected
      : options.findIndex((o) => !o.disabled);

  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    const update = () => {
      const item = list?.querySelector<HTMLElement>('[aria-checked="true"]');
      if (!item) return setIndicator(undefined);
      setIndicator({
        '--_x': `${item.offsetLeft}px`,
        '--_w': `${item.offsetWidth}px`,
      } as CSSProperties);
    };
    update();
    if (!list || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(list);
    return () => observer.disconnect();
  }, [value]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (disabled) return;
    const blocked = options.map((o) => !!o.disabled);
    const next =
      nextIndex(event.key, tabStop, blocked, 'horizontal', isRtl(event.currentTarget)) ??
      nextIndex(event.key, tabStop, blocked, 'vertical');
    const option = next == null ? undefined : options[next];
    if (next == null || !option) return;
    event.preventDefault();
    setValue(option.value);
    listRef.current?.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus();
  };

  return (
    <div
      ref={mergedRef}
      role="radiogroup"
      aria-labelledby={labelledBy ?? fieldLabelId}
      aria-describedby={field['aria-describedby']}
      aria-invalid={field['aria-invalid']}
      data-disabled={disabled || undefined}
      className={cx('pxl-segmented', className)}
      data-size={size}
      data-full-width={fullWidth || undefined}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {indicator && (
        <span className="pxl-segmented__indicator" style={indicator} aria-hidden="true" />
      )}
      {options.map((option, i) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          tabIndex={i === tabStop ? 0 : -1}
          disabled={disabled || option.disabled}
          className="pxl-segmented__option"
          onClick={() => setValue(option.value)}
        >
          {option.icon}
          <span className="pxl-segmented__label">{option.label}</span>
        </button>
      ))}
      <input ref={resetRef} type="hidden" name={name} value={value} disabled={disabled} />
    </div>
  );
}
