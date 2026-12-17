'use client';

import { cx, useMergedRefs } from '@pablo-v/core';
import {
  type ComponentPropsWithRef,
  type FocusEvent,
  type Key,
  type ReactNode,
  type UIEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface VirtualListProps<T> extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  items: readonly T[];
  /** Row height in px, fixed or per item. Rows are not measured, so this must match the rendered height. */
  itemSize: number | ((item: T, index: number) => number);
  /** Renders one row. */
  children: (item: T, index: number) => ReactNode;
  /** Stable key per row. Defaults to the index. */
  getKey?: (item: T, index: number) => Key;
  /** Rows rendered beyond each edge of the viewport. */
  overscan?: number;
}

const byIndex = (_: unknown, index: number): Key => index;

export function VirtualList<T>({
  items,
  itemSize,
  children,
  getKey = byIndex,
  overscan = 4,
  className,
  ref,
  onScroll,
  onFocus,
  onBlur,
  ...rest
}: VirtualListProps<T>) {
  const own = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(own, ref);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewport, setViewport] = useState(0);
  // Tracked by key, so the focused row stays mounted when the data is reordered.
  const [focusedKey, setFocusedKey] = useState<Key | null>(null);

  const offsets = useMemo(() => {
    const out = new Float64Array(items.length + 1);
    let total = 0;
    items.forEach((item, index) => {
      total += typeof itemSize === 'number' ? itemSize : itemSize(item, index);
      out[index + 1] = total;
    });
    return out;
  }, [items, itemSize]);
  const offset = (index: number) => offsets[index] ?? 0;

  useLayoutEffect(() => {
    const el = own.current;
    if (!el) return;
    setViewport(el.clientHeight);
    setScrollTop(el.scrollTop);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setViewport(el.clientHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Scrolling re-renders without new items, so the key lookup runs only when the data changes.
  const focused = useMemo(
    () =>
      focusedKey === null
        ? -1
        : items.findIndex((item, index) => getKey(item, index) === focusedKey),
    [items, focusedKey, getKey],
  );

  const first = Math.max(0, findRow(offsets, scrollTop) - overscan);
  const last = Math.min(items.length - 1, findRow(offsets, scrollTop + viewport) + overscan);
  const rows: number[] = [];
  for (let index = first; index <= last; index++) rows.push(index);
  // Keep the row holding focus mounted so scrolling it away does not drop focus to the body,
  // in its place in the DOM so assistive technology reads the rows in order.
  if (focused >= 0 && focused < first) rows.unshift(focused);
  else if (focused > last) rows.push(focused);

  return (
    <div
      ref={mergedRef}
      role="list"
      // Focusable so keyboard users can scroll it.
      tabIndex={0}
      className={cx('pxl-virtual-list', className)}
      onScroll={(event: UIEvent<HTMLDivElement>) => {
        setScrollTop(event.currentTarget.scrollTop);
        onScroll?.(event);
      }}
      onFocus={(event: FocusEvent<HTMLDivElement>) => {
        const row = event.nativeEvent
          .composedPath()
          .find(
            (node): node is HTMLElement =>
              node instanceof HTMLElement &&
              node.parentElement?.parentElement === event.currentTarget &&
              node.classList.contains('pxl-virtual-list__item'),
          );
        const index = row ? Number(row.dataset.index) : -1;
        setFocusedKey(index >= 0 && index < items.length ? getKey(items[index] as T, index) : null);
        onFocus?.(event);
      }}
      onBlur={(event: FocusEvent<HTMLDivElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusedKey(null);
        onBlur?.(event);
      }}
      {...rest}
    >
      <div className="pxl-virtual-list__content" style={{ blockSize: offset(items.length) }}>
        {rows.map((index) => {
          const item = items[index] as T;
          return (
            <div
              key={getKey(item, index)}
              role="listitem"
              aria-setsize={items.length}
              aria-posinset={index + 1}
              data-index={index}
              className="pxl-virtual-list__item"
              style={{
                insetBlockStart: offset(index),
                blockSize: offset(index + 1) - offset(index),
              }}
            >
              {children(item, index)}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Index of the row that contains the given scroll position. */
function findRow(offsets: Float64Array, position: number) {
  let low = 0;
  let high = offsets.length - 2;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if ((offsets[mid] ?? 0) <= position) low = mid;
    else high = mid - 1;
  }
  return Math.max(0, low);
}
