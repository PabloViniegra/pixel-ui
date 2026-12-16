'use client';

import { cx, type PixelSize, useFormReset, useMergedRefs } from '@pablo-v/core';
import { useFieldControl } from '@pablo-v/field';
import { type ComponentPropsWithRef, type CSSProperties, useState } from 'react';
import { parseHex, toCss, toHex } from './color.js';
import { type ColorValueProps, useColor } from './use-color.js';

export interface ColorFieldProps
  extends ColorValueProps,
    Omit<
      ComponentPropsWithRef<'input'>,
      'size' | 'value' | 'defaultValue' | 'onChange' | 'prefix'
    > {
  /** @default 'md' */
  size?: PixelSize;
  /** Shows the error style. Inside a `Field` with `error` this is automatic. */
  invalid?: boolean;
  /** Applied to the outer box; `className` goes there too. */
  style?: CSSProperties;
}

/**
 * Hex text input with a live swatch. Valid input applies as you type; on
 * blur, Enter or Escape the text settles to the normalised hex, and text that
 * is not a hex colour goes back to the last valid one.
 */
export function ColorField({
  value,
  defaultValue,
  onValueChange,
  onChange,
  size = 'md',
  invalid,
  className,
  style,
  onBlur,
  onKeyDown,
  ref,
  ...rest
}: ColorFieldProps) {
  const { color, setColor } = useColor({ value, defaultValue, onValueChange, onChange });
  const [draft, setDraft] = useState<string | null>(null);
  const resetRef = useFormReset(() => {
    setDraft(null);
    const initial = value === undefined && defaultValue !== undefined && parseHex(defaultValue);
    if (initial) setColor(initial);
  });
  const mergedRef = useMergedRefs(ref, resetRef);
  const badDraft = draft != null && parseHex(draft) == null;
  const props = useFieldControl(rest, invalid || badDraft);

  return (
    <span
      className={cx('pxl-input', 'pxl-color-field', className)}
      style={style}
      data-size={size}
      data-invalid={props['aria-invalid'] ? true : undefined}
      data-disabled={props.disabled || undefined}
    >
      <span className="pxl-input__affix pxl-color-field__swatch" aria-hidden="true">
        <span style={{ '--_color': toCss(color) } as CSSProperties} />
      </span>
      <input
        type="text"
        autoComplete="off"
        spellCheck={false}
        className="pxl-input__control pxl-color-field__control"
        {...props}
        ref={mergedRef}
        value={draft ?? toHex(color)}
        onChange={(event) => {
          const text = event.currentTarget.value;
          setDraft(text);
          const parsed = parseHex(text);
          if (parsed) setColor(parsed);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setDraft(null);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === 'Enter' || event.key === 'Escape') setDraft(null);
        }}
      />
    </span>
  );
}
