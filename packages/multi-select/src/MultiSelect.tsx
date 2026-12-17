'use client';

import {
  Listbox,
  type ListboxOption,
  matchesQuery,
  type OptionInput,
  optionId,
  toOption,
} from '@pablo-v/autocomplete';
import { Chip } from '@pablo-v/chip';
import {
  cx,
  nextIndex,
  type PixelSize,
  useControllableState,
  useDismiss,
  useFormReset,
  useMergedRefs,
} from '@pablo-v/core';
import { useFieldControl, useFieldLabelId } from '@pablo-v/field';
import { ChevronDownIcon } from '@pablo-v/pixel-icons';
import {
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface MultiSelectProps
  extends Omit<
    ComponentPropsWithRef<'input'>,
    'size' | 'prefix' | 'value' | 'defaultValue' | 'onChange'
  > {
  /** Choices. Strings are shorthand for `{ value, label }` with the same text. */
  options: readonly OptionInput[];
  /** Selected values, in selection order. */
  value?: readonly string[];
  /** Initial selected values when uncontrolled. */
  defaultValue?: readonly string[];
  /** Called with every selected value and option after each change. */
  onValueChange?: (value: string[], options: ListboxOption[]) => void;
  /** @deprecated Renamed to `onValueChange`; removed in 1.0. */
  onChange?: (value: string[], options: ListboxOption[]) => void;
  /** Text in the input. Controlled when given. */
  inputValue?: string;
  /** Called with the text in the input on every keystroke, and with `''` once a pick clears it. */
  onInputChange?: (text: string) => void;
  /** Replaces the default case- and accent-insensitive "contains" match. */
  filter?: (option: ListboxOption, query: string) => boolean;
  /** @default 'No results' */
  emptyMessage?: ReactNode;
  /** Results are being fetched: an empty list shows `loadingMessage` instead of `emptyMessage`. */
  loading?: boolean;
  /** @default 'Loading…' */
  loadingMessage?: ReactNode;
  /**
   * Validation message when `required`, nothing is picked and search text is left over.
   * @default 'Select at least one option.'
   */
  unmatchedMessage?: string;
  /** Accessible name of each chip's remove button. @default (label) => `Remove ${label}` */
  removeLabel?: (label: string) => string;
  /** Announced when a value is removed. @default (label) => `${label} removed` */
  removedMessage?: (label: string) => string;
  /** @default 'md' */
  size?: PixelSize;
  /** Shows the error style. Inside a `Field` with `error` this is automatic. */
  invalid?: boolean;
  /** Applied to the outer box; `className` goes there too. */
  style?: CSSProperties;
}

const EMPTY: readonly string[] = [];

/**
 * Combobox that picks several options. Selected values show as removable
 * chips; the list stays open while choosing.
 */
export function MultiSelect({
  options: optionsProp,
  value: valueProp,
  defaultValue = EMPTY,
  onValueChange,
  onChange,
  inputValue,
  onInputChange,
  filter = matchesQuery,
  emptyMessage = 'No results',
  loading = false,
  loadingMessage = 'Loading…',
  unmatchedMessage = 'Select at least one option.',
  removeLabel = (label) => `Remove ${label}`,
  removedMessage = (label) => `${label} removed`,
  size = 'md',
  invalid,
  className,
  style,
  name,
  placeholder,
  ref,
  onKeyDown,
  onBlur,
  ...rest
}: MultiSelectProps) {
  const options = useMemo(() => optionsProp.map(toOption), [optionsProp]);
  // Async results may no longer hold the chosen options; keep them so their chips survive a new search.
  const picked = useRef(new Map<string, ListboxOption>());
  const find = (v: string | undefined) =>
    options.find((o) => o.value === v) ?? (v == null ? undefined : picked.current.get(v));
  const [value, setValue, resetValue] = useControllableState<readonly string[]>({
    value: valueProp,
    defaultValue,
    onChange: (next) =>
      (onValueChange ?? onChange)?.(
        [...next],
        next.flatMap((v) => find(v) ?? []),
      ),
  });
  const [query, setQuery] = useControllableState({
    value: inputValue,
    defaultValue: '',
    onChange: onInputChange,
  });
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [announcement, setAnnouncement] = useState('');
  const boxRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(
    inputRef,
    ref,
    useFormReset(() => {
      resetValue();
      setOpen(false);
      setQuery('');
    }),
  );
  const listId = useId();
  const props = useFieldControl(rest, invalid);
  const labelId = useFieldLabelId();
  const disabled = props.disabled;
  const inert = disabled || props.readOnly;

  const matches = useMemo(
    () => options.filter((option) => filter(option, query)),
    [options, filter, query],
  );
  const selected = value.flatMap((v) => find(v) ?? []);

  // Options selected through `value` must keep their chip once a new search drops them too.
  useEffect(() => {
    for (const option of options)
      if (value.includes(option.value)) picked.current.set(option.value, option);
  }, [options, value]);

  // Leftover search text is not a selection, so it must not satisfy `required`.
  const unpicked = !!props.required && value.length === 0 && query.trim() !== '';
  useEffect(() => {
    inputRef.current?.setCustomValidity(unpicked ? unmatchedMessage : '');
  }, [unpicked, unmatchedMessage]);

  useDismiss(open, () => setOpen(false), [boxRef, listRef]);

  const openList = (nextQuery: string) => {
    if (inert) return;
    setQuery(nextQuery);
    const list = options.filter((option) => filter(option, nextQuery));
    setActiveIndex(list.findIndex((o) => !o.disabled));
    setOpen(true);
  };

  const toggle = (option: ListboxOption) => {
    if (inert) return;
    picked.current.set(option.value, option);
    setValue(
      value.includes(option.value)
        ? value.filter((v) => v !== option.value)
        : [...value, option.value],
    );
    if (query !== '') {
      setQuery('');
      setActiveIndex(options.filter((o) => filter(o, '')).indexOf(option));
    }
  };

  const announceRemoved = (target: string | undefined) => {
    const option = find(target);
    if (!option) return;
    const message = removedMessage(option.label);
    // Identical text would not be re-announced, so a repeat gets a trailing no-break space.
    setAnnouncement((prev) => (prev === message ? `${message}\u00a0` : message));
  };

  const remove = (target: string) => {
    if (inert) return;
    setValue(value.filter((v) => v !== target));
    announceRemoved(target);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        openList(query);
        return;
      }
      const next = nextIndex(
        event.key,
        activeIndex,
        matches.map((o) => !!o.disabled),
      );
      if (next != null) setActiveIndex(next);
    } else if (event.key === 'Enter' && open) {
      const option = matches[activeIndex];
      if (option && !option.disabled) {
        event.preventDefault();
        toggle(option);
      }
    } else if (event.key === 'Backspace' && query === '' && value.length > 0 && !inert) {
      event.preventDefault();
      setValue(value.slice(0, -1));
      announceRemoved(value.at(-1));
    }
  };

  const active = open && activeIndex >= 0 && matches[activeIndex] ? activeIndex : -1;

  return (
    <>
      <div
        ref={boxRef}
        className={cx('pxl-input', 'pxl-multi-select', className)}
        style={style}
        data-size={size}
        data-open={open || undefined}
        data-loading={loading || undefined}
        data-invalid={props['aria-invalid'] ? true : undefined}
        data-disabled={disabled || undefined}
        onPointerDown={(event) => {
          if (inert || event.target === inputRef.current) return;
          if ((event.target as Element).closest('.pxl-chip')) return;
          event.preventDefault();
          inputRef.current?.focus();
          if (open) setOpen(false);
          else openList(query);
        }}
      >
        <div className="pxl-multi-select__values">
          {selected.map((option) => (
            <Chip
              key={option.value}
              size="sm"
              disabled={disabled}
              onRemove={props.readOnly ? undefined : () => remove(option.value)}
              removeLabel={removeLabel(option.label)}
            >
              {option.label}
            </Chip>
          ))}
          <input
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open && matches.length > 0}
            aria-controls={open && matches.length > 0 ? listId : undefined}
            aria-activedescendant={active >= 0 ? optionId(listId, active) : undefined}
            autoComplete="off"
            spellCheck={false}
            className="pxl-input__control pxl-multi-select__control"
            placeholder={selected.length === 0 ? placeholder : undefined}
            {...props}
            // The text box is only a filter, so native validation must not block a form that has values.
            required={props.required && value.length === 0}
            aria-required={props.required || undefined}
            ref={mergedRef}
            value={query}
            onChange={(event) => openList(event.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={(event) => {
              onBlur?.(event);
              setOpen(false);
              setQuery('');
            }}
          />
        </div>
        <span className="pxl-input__affix pxl-multi-select__chevron" aria-hidden="true">
          <ChevronDownIcon />
        </span>
      </div>
      <span role="status" className="pxl-visually-hidden">
        {announcement}
      </span>
      {name &&
        value.map((v) => (
          <input key={v} type="hidden" form={rest.form} name={name} value={v} disabled={disabled} />
        ))}
      <Listbox
        ref={listRef}
        id={listId}
        open={open}
        anchorRef={boxRef}
        options={matches}
        activeIndex={active}
        isSelected={(v) => value.includes(v)}
        onSelect={toggle}
        onActivate={setActiveIndex}
        emptyMessage={loading ? loadingMessage : emptyMessage}
        highlight={query}
        multiselectable
        labelledBy={props['aria-labelledby'] ?? labelId}
        label={props['aria-label']}
      />
    </>
  );
}
