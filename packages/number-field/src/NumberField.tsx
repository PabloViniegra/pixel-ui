'use client';

import {
  clamp,
  cx,
  type PixelSize,
  useControllableState,
  useFormReset,
  useMergedRefs,
} from '@pablo-v/core';
import { useFieldControl } from '@pablo-v/field';
import { MinusIcon, PlusIcon } from '@pablo-v/pixel-icons';
import {
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useState,
} from 'react';

export interface NumberFieldProps
  extends Omit<
    ComponentPropsWithRef<'input'>,
    'size' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step' | 'type'
  > {
  /** Current number, or `null` when empty. Controlled when given. */
  value?: number | null;
  /** Initial number when uncontrolled. */
  defaultValue?: number | null;
  /** Fires when a typed value is committed (blur or Enter) and on every step. */
  onValueChange?: (value: number | null) => void;
  /** @deprecated Renamed to `onValueChange`; removed in 1.0. */
  onChange?: (value: number | null) => void;
  /** Lowest value; typed and stepped values clamp to it. */
  min?: number;
  /** Highest value; typed and stepped values clamp to it. */
  max?: number;
  /** @default 1 */
  step?: number;
  /** @default 'md' */
  size?: PixelSize;
  /** Shows the error style. Inside a `Field` with `error` this is automatic. */
  invalid?: boolean;
  /**
   * Formats the value with this locale's separators and reads typed text the same way, e.g.
   * `'de-DE'` shows `1.234,5`. Without it or `formatOptions` the value shows as plain digits.
   */
  locale?: string;
  /** Display format, e.g. `{ style: 'currency', currency: 'EUR' }`. Typed text may omit symbols. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Accessible name of the plus button. @default 'Increase' */
  incrementLabel?: string;
  /** Accessible name of the minus button. @default 'Decrease' */
  decrementLabel?: string;
  /** Applied to the outer box; `className` goes there too. */
  style?: CSSProperties;
}

function decimals(n: number) {
  const [digits = '', exponent = '0'] = String(n).split('e');
  return Math.max(0, (digits.split('.')[1] ?? '').length - Number(exponent));
}

// Rounding in decimal notation avoids `toFixed` errors such as 2.55 → 2.5.
function round(n: number, precision: number) {
  if (String(n).includes('e')) return Number(n.toFixed(precision));
  return Number(`${Math.round(Number(`${n}e${precision}`))}e-${precision}`);
}

/** Reads typed text as a number, `null` when blank, `undefined` when unreadable. */
function parseText(text: string, formatter: Intl.NumberFormat | undefined) {
  if (text.trim() === '') return null;
  if (!formatter) {
    const n = Number(
      text
        .trim()
        .replace(/\u2212/g, '-')
        .replace(',', '.'),
    );
    return Number.isFinite(n) ? n : undefined;
  }

  const { locale, numberingSystem, style } = formatter.resolvedOptions();
  const plain = new Intl.NumberFormat(locale, { numberingSystem });
  const normalize = (value: string) =>
    value
      .replace(/[\u061c\u200e\u200f]/g, '')
      .replace(/\u2212/g, '-')
      .replace(/\s/g, ' ');
  let clean = normalize(text).trim();
  for (let digit = 0; digit < 10; digit++) {
    clean = clean.replaceAll(plain.format(digit), String(digit));
  }
  const first = clean.search(/\d/);
  if (first === -1) return undefined;
  const last = clean.search(/\d\D*$/) + 1;
  const parts = plain.formatToParts(1234567.89);
  const group = normalize(parts.find((part) => part.type === 'group')?.value ?? '');
  const decimal = parts.find((part) => part.type === 'decimal')?.value ?? '.';
  const start = clean.slice(0, first).endsWith(decimal) ? first - decimal.length : first;
  const end = clean.startsWith(decimal, last) ? last + decimal.length : last;
  const before = clean.slice(0, start).trim();
  const after = clean.slice(end).trim();
  const [whole = '', fraction, ...extra] = clean.slice(start, end).split(decimal);
  const groups = group && whole ? whole.split(group) : [whole];
  if (
    extra.length ||
    (fraction !== undefined && !/^\d*$/.test(fraction)) ||
    (whole && groups.some((part) => !/^\d+$/.test(part)))
  )
    return undefined;

  const negative =
    before.includes('-') || after.includes('-') || (before.startsWith('(') && after.endsWith(')'));
  const magnitude = Number(`${groups.join('')}.${fraction ?? ''}`);
  const n = (negative ? -magnitude : magnitude) / (style === 'percent' ? 100 : 1);
  if (!Number.isFinite(n)) return undefined;

  const formatted = normalize(formatter.format(n));
  const firstDigit = formatted.match(/\p{Decimal_Number}/u);
  const lastDigit = formatted.match(/\p{Decimal_Number}(?=\P{Decimal_Number}*$)/u);
  const expectedBefore = formatted.slice(0, firstDigit?.index ?? 0).trim();
  const expectedAfter = formatted
    .slice((lastDigit?.index ?? 0) + (lastDigit?.[0].length ?? 0))
    .trim();
  if (before && before !== expectedBefore && before !== '-' && before !== '+') return undefined;
  if (after && after !== expectedAfter) return undefined;
  return n;
}

/**
 * Numeric entry (`spinbutton`) between decrement and increment compartments.
 * Arrow keys step, Page keys step ×10, Home and End jump to the bounds. Shares
 * the Input box, so import `@pablo-v/input/style.css` too.
 */
export function NumberField({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  onChange,
  min = Number.NEGATIVE_INFINITY,
  max = Number.POSITIVE_INFINITY,
  step = 1,
  size = 'md',
  invalid,
  incrementLabel = 'Increase',
  decrementLabel = 'Decrease',
  locale,
  formatOptions,
  className,
  style,
  onBlur,
  onKeyDown,
  readOnly,
  ref,
  ...rest
}: NumberFieldProps) {
  const [value, setValue, resetValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange ?? onChange,
  });
  const [draft, setDraft] = useState<string | null>(null);
  const resetRef = useFormReset(() => {
    resetValue();
    setDraft(null);
  });
  const mergedRef = useMergedRefs(ref, resetRef);
  const props = useFieldControl(rest, invalid);
  const locked = props.disabled || readOnly;
  const precision = decimals(step);
  const format = locale != null || formatOptions != null;
  const percent = formatOptions?.style === 'percent';
  const formatter = format
    ? new Intl.NumberFormat(locale, {
        // Keeps a fine step visible past the format's default three decimals.
        ...(precision > 3 && { maximumFractionDigits: precision + (percent ? -2 : 0) }),
        ...formatOptions,
      })
    : undefined;
  const formatted = value == null ? undefined : formatter?.format(value);
  // Keeps focus in the input, so a button disabled at a bound does not drop focus to the page.
  const keepFocus = (event: MouseEvent) => event.preventDefault();

  const commit = (next: number | null) => {
    setDraft(null);
    const normalized = next == null ? null : clamp(round(next, precision), min, max);
    if (normalized !== value) setValue(normalized);
  };

  const parse = () => {
    if (draft == null) return value;
    const n = parseText(draft, formatter);
    return n === undefined ? value : n;
  };

  const stepBy = (delta: number) => {
    const base = parse();
    commit(base == null ? (Number.isFinite(min) ? min : 0) : base + delta * step);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || locked) return;
    const steps: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
    if (event.key in steps) {
      event.preventDefault();
      stepBy(steps[event.key] ?? 0);
    } else if (event.key === 'Enter') commit(parse());
    else if (event.key === 'Home' && Number.isFinite(min)) {
      event.preventDefault();
      commit(min);
    } else if (event.key === 'End' && Number.isFinite(max)) {
      event.preventDefault();
      commit(max);
    }
  };

  const stepButton = (delta: number, label: string, atBound: boolean, icon: ReactNode) => (
    <span className="pxl-input__affix">
      <button
        type="button"
        tabIndex={-1}
        className="pxl-number-field__step"
        aria-label={label}
        disabled={locked || atBound}
        onMouseDown={keepFocus}
        onClick={() => stepBy(delta)}
      >
        {icon}
      </button>
    </span>
  );

  return (
    <span
      className={cx('pxl-input', 'pxl-number-field', className)}
      style={style}
      data-size={size}
      data-invalid={props['aria-invalid'] ? true : undefined}
      data-disabled={props.disabled || undefined}
    >
      {stepButton(-1, decrementLabel, value != null && value <= min, <MinusIcon />)}
      <input
        type="text"
        inputMode={precision > 0 || min < 0 ? 'decimal' : 'numeric'}
        role="spinbutton"
        autoComplete="off"
        className="pxl-input__control"
        aria-valuenow={value ?? undefined}
        aria-valuetext={formatted}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        readOnly={readOnly}
        {...props}
        ref={mergedRef}
        value={draft ?? formatted ?? (value == null ? '' : String(value))}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          onBlur?.(event);
          if (draft != null) commit(parse());
        }}
      />
      {stepButton(1, incrementLabel, value != null && value >= max, <PlusIcon />)}
    </span>
  );
}
