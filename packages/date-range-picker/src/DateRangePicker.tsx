'use client';

import {
  Calendar,
  type CalendarRangeProps,
  compareDays,
  type DateRange,
  isSameDay,
} from '@pablo-v/calendar';
import {
  type Align,
  cx,
  type PixelSize,
  useControllableState,
  useFormReset,
  useMergedRefs,
} from '@pablo-v/core';
import { DateSegments, type DateSegmentsProps } from '@pablo-v/date-field';
import { DatePickerPopover, DatePickerTrigger } from '@pablo-v/date-picker';
import { useFieldControl, useFieldLabelId } from '@pablo-v/field';
import { type CSSProperties, type KeyboardEvent, useEffect, useId, useRef, useState } from 'react';

export interface DateRangePickerProps
  extends Omit<
    DateSegmentsProps,
    'value' | 'onValueChange' | 'onChange' | 'controlId' | 'name' | 'style' | 'ref' | 'defaultValue'
  > {
  /** Selected range, or `null` for none. Controlled when given. */
  value?: DateRange | null;
  /** Initial range when uncontrolled. */
  defaultValue?: DateRange | null;
  /** Called with a complete, ordered range, or `null` once it is cleared or invalid. */
  onValueChange?: (range: DateRange | null) => void;
  /** @deprecated Renamed to `onValueChange`; removed in 1.0. */
  onChange?: (range: DateRange | null) => void;
  /** Calendar open state. Controlled when given; pair it with `onOpenChange`. */
  open?: boolean;
  /** Initial calendar state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called when the calendar opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** @default 'md' */
  size?: PixelSize;
  /** Id of the first segment. Inside a `Field` this is automatic. */
  id?: string;
  /** Names of hidden inputs that submit the ends as `YYYY-MM-DD`. */
  startName?: string;
  /** Name of the hidden input that submits the end date as `YYYY-MM-DD`. */
  endName?: string;
  /** @default 'Start date' */
  startLabel?: string;
  /** @default 'End date' */
  endLabel?: string;
  /** Marks extra days as unavailable in the calendar. */
  isDateDisabled?: (date: Date) => boolean;
  /** Extra props for the pop-up range `Calendar`, such as `isDateDisabled`. */
  calendarProps?: Omit<CalendarRangeProps, 'mode' | 'value' | 'onValueChange' | 'onChange'>;
  /** Accessible name of the calendar button and panel. @default 'Choose dates' */
  pickerLabel?: string;
  /** @default 'end' */
  align?: Align;
  /** Applied to the outer box. */
  style?: CSSProperties;
}

/**
 * Start and end DateSegments in one box, with a calendar that picks both ends
 * in two clicks. Either end can also be typed.
 */
export function DateRangePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  onChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  size = 'md',
  id,
  startName,
  endName,
  startLabel = 'Start date',
  endLabel = 'End date',
  isDateDisabled,
  calendarProps,
  pickerLabel = 'Choose dates',
  align,
  invalid,
  locale,
  min,
  max,
  readOnly,
  className,
  style,
  onKeyDown,
  'aria-labelledby': labelledBy,
  'aria-label': ariaLabel,
  ...rest
}: DateRangePickerProps) {
  const [range, setRange, resetRange] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange ?? onChange,
  });
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [start, setStart] = useState<Date | null>(range?.start ?? null);
  const [end, setEnd] = useState<Date | null>(range?.end ?? null);
  const boxRef = useRef<HTMLSpanElement>(null);
  const boxRefs = useMergedRefs(
    boxRef,
    useFormReset(() => {
      if (valueProp !== undefined) return;
      resetRange();
      setStart(defaultValue?.start ?? null);
      setEnd(defaultValue?.end ?? null);
    }),
  );
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Typed ends may be incomplete or reversed while `range` is null, so only a
  // range that differs from the last one emitted resyncs them.
  const emitted = useRef(range);
  // biome-ignore lint/correctness/useExhaustiveDependencies: keyed on the timestamps, not the Date identities
  useEffect(() => {
    const last = emitted.current;
    if (isSameDay(range?.start, last?.start) && isSameDay(range?.end, last?.end)) return;
    if (range == null && last == null) return;
    emitted.current = range;
    setStart(range?.start ?? null);
    setEnd(range?.end ?? null);
  }, [range?.start.getTime(), range?.end.getTime()]);

  const control = useFieldControl(
    {
      id,
      'aria-describedby': rest['aria-describedby'],
      'aria-invalid': rest['aria-invalid'],
      required: rest.required,
      disabled: rest.disabled,
    },
    invalid,
  );
  const disabled = control.disabled ?? false;
  const reversed = start != null && end != null && compareDays(start, end) > 0;
  const isInvalid = !!control['aria-invalid'] || reversed;
  const fieldLabelId = useFieldLabelId();
  // Each group is named through aria-labelledby, which would mask an aria-label on it.
  const ownLabel = (labelledBy ?? fieldLabelId) ? undefined : ariaLabel;
  const groupLabel = labelledBy ?? fieldLabelId ?? (ownLabel ? `${panelId}-label` : undefined);

  const commit = (nextStart: Date | null, nextEnd: Date | null) => {
    setStart(nextStart);
    setEnd(nextEnd);
    const next =
      nextStart && nextEnd && compareDays(nextStart, nextEnd) <= 0
        ? { start: nextStart, end: nextEnd }
        : null;
    if (next == null && emitted.current == null) return;
    emitted.current = next;
    setRange(next);
  };

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  const segmentProps = {
    ...rest,
    locale,
    min,
    max,
    readOnly,
    disabled,
    required: control.required,
    invalid: isInvalid || undefined,
    'aria-describedby': control['aria-describedby'],
  };

  return (
    <>
      <span
        ref={boxRefs}
        className={cx('pxl-input', 'pxl-date-range-picker', className)}
        style={style}
        data-size={size}
        data-invalid={isInvalid || undefined}
        data-disabled={disabled || undefined}
        onKeyDown={(event: KeyboardEvent<HTMLSpanElement>) => {
          onKeyDown?.(event);
          if (event.altKey && event.key === 'ArrowDown' && !disabled && !readOnly) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {ownLabel && (
          <span id={`${panelId}-label`} hidden>
            {ownLabel}
          </span>
        )}
        <span id={`${panelId}-start`} hidden>
          {startLabel}
        </span>
        <span id={`${panelId}-end`} hidden>
          {endLabel}
        </span>
        <DateSegments
          {...segmentProps}
          aria-labelledby={cx(groupLabel, `${panelId}-start`)}
          controlId={control.id}
          name={reversed ? undefined : startName}
          value={start}
          onValueChange={(date) => commit(date, end)}
        />
        <span className="pxl-date-range-picker__dash" aria-hidden="true">
          –
        </span>
        <DateSegments
          {...segmentProps}
          aria-labelledby={cx(groupLabel, `${panelId}-end`)}
          name={reversed ? undefined : endName}
          value={end}
          onValueChange={(date) => commit(start, date)}
        />
        {reversed && startName && (
          <input type="hidden" name={startName} value="" disabled={disabled} />
        )}
        {reversed && endName && <input type="hidden" name={endName} value="" disabled={disabled} />}
        <span className="pxl-input__affix">
          <DatePickerTrigger
            ref={triggerRef}
            open={open}
            controls={panelId}
            aria-label={pickerLabel}
            disabled={disabled || readOnly}
            onClick={() => (open ? close(false) : setOpen(true))}
          />
        </span>
      </span>
      <DatePickerPopover
        id={panelId}
        aria-label={pickerLabel}
        open={open}
        onClose={close}
        anchorRef={boxRef}
        align={align}
      >
        <Calendar
          {...calendarProps}
          mode="range"
          locale={locale}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled ?? calendarProps?.isDateDisabled}
          value={start && end && !reversed ? { start, end } : null}
          onValueChange={(next) => {
            commit(next.start, next.end);
            close(true);
          }}
        />
      </DatePickerPopover>
    </>
  );
}
