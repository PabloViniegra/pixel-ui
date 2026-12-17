'use client';

import { cx, isRtl, useControllableState, useIsomorphicLayoutEffect } from '@pablo-v/core';
import { ChevronRightIcon } from '@pablo-v/pixel-icons';
import {
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useRef,
  useState,
} from 'react';

export interface TreeViewItem {
  /** Unique across the whole tree. */
  id: string;
  label: ReactNode;
  /** Text for type-ahead when `label` is not a string. */
  textValue?: string;
  /** Decorative node before the label. */
  icon?: ReactNode;
  children?: TreeViewItem[];
  /** Focusable, but cannot be selected or expanded. */
  disabled?: boolean;
}

export interface TreeViewProps
  extends Omit<ComponentPropsWithRef<'ul'>, 'children' | 'defaultValue'> {
  items: TreeViewItem[];
  /** Id of the selected item (controlled); `null` for none. */
  value?: string | null;
  /** @default null */
  defaultValue?: string | null;
  onValueChange?: (value: string | null, item: TreeViewItem | null) => void;
  /** Ids of the open branches (controlled). */
  expanded?: string[];
  /** @default [] */
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
}

interface Visible {
  item: TreeViewItem;
  parentId: string | null;
  branch: boolean;
  depth: number;
  posinset: number;
  setsize: number;
}

// Visible items in order. They render as siblings carrying aria-level, so each treeitem's
// content is only its own label (nested groups would fold the children's text into it).
function flatten(
  items: TreeViewItem[],
  open: Set<string>,
  parentId: string | null = null,
  depth = 1,
) {
  const out: Visible[] = [];
  items.forEach((item, i) => {
    const branch = (item.children?.length ?? 0) > 0;
    out.push({ item, parentId, branch, depth, posinset: i + 1, setsize: items.length });
    if (branch && open.has(item.id))
      out.push(...flatten(item.children ?? [], open, item.id, depth + 1));
  });
  return out;
}

/** Ids of the items above `id`, outermost first, or `null` if it is not in the tree. */
function ancestorsOf(items: TreeViewItem[], id: string): string[] | null {
  for (const item of items) {
    if (item.id === id) return [];
    const below = item.children && ancestorsOf(item.children, id);
    if (below) return [item.id, ...below];
  }
  return null;
}

const text = (item: TreeViewItem) =>
  (item.textValue ?? (typeof item.label === 'string' ? item.label : '')).toLowerCase();

/** Hierarchical list following the WAI-ARIA tree pattern, with single selection. */
export function TreeView({
  items,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  expanded: expandedProp,
  defaultExpanded = [],
  onExpandedChange,
  className,
  onKeyDown,
  ...rest
}: TreeViewProps) {
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: undefined,
  });
  const [expanded, setExpanded] = useControllableState({
    value: expandedProp,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  });
  const [focused, setFocused] = useState<string | null>(null);
  const nodes = useRef(new Map<string, HTMLLIElement>());
  const lostFocus = useRef(false);

  const open = new Set(expanded);
  const visible = flatten(items, open);
  const isVisible = (id: string | null) => id != null && visible.some((v) => v.item.id === id);
  // A branch closed from outside hides the focused item; its nearest visible ancestor takes over.
  const ancestor =
    focused != null && !isVisible(focused)
      ? ancestorsOf(items, focused)?.findLast((id) => isVisible(id))
      : undefined;
  const tabStop = isVisible(focused)
    ? focused
    : (ancestor ?? (isVisible(value) ? value : (visible[0]?.item.id ?? null)));

  const focus = (id: string) => nodes.current.get(id)?.focus();

  // One stable ref callback per item: a new one each render would run the cleanup every time.
  const nodeRefs = useRef(new Map<string, (el: HTMLLIElement | null) => () => void>());
  const nodeRef = (id: string) => {
    let callback = nodeRefs.current.get(id);
    if (!callback) {
      callback = (el) => {
        if (el) nodes.current.set(id, el);
        return () => {
          // Removing the focused item would drop focus to the body.
          if (el === document.activeElement) lostFocus.current = true;
          nodes.current.delete(id);
          nodeRefs.current.delete(id);
        };
      };
      nodeRefs.current.set(id, callback);
    }
    return callback;
  };

  useIsomorphicLayoutEffect(() => {
    if (!lostFocus.current) return;
    lostFocus.current = false;
    if (tabStop != null) focus(tabStop);
  });
  const select = (item: TreeViewItem) => {
    if (item.disabled) return;
    setValue(item.id);
    onValueChange?.(item.id, item);
  };
  const setOpen = (id: string, next: boolean) => {
    if (open.has(id) === next) return;
    setExpanded(next ? [...expanded, id] : expanded.filter((e) => e !== id));
  };

  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const index = visible.findIndex((v) => v.item.id === tabStop);
    const current = visible[index];
    if (!current) return;
    const rtl = isRtl(event.currentTarget);
    const inward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const outward = rtl ? 'ArrowRight' : 'ArrowLeft';
    const { item, branch, parentId } = current;
    let target: string | null | undefined;

    switch (event.key) {
      case 'ArrowDown':
        target = visible[index + 1]?.item.id;
        break;
      case 'ArrowUp':
        target = visible[index - 1]?.item.id;
        break;
      case 'Home':
        target = visible[0]?.item.id;
        break;
      case 'End':
        target = visible[visible.length - 1]?.item.id;
        break;
      case inward:
        if (branch && !item.disabled && !open.has(item.id)) setOpen(item.id, true);
        else if (branch && open.has(item.id)) target = item.children?.[0]?.id;
        break;
      case outward:
        if (branch && open.has(item.id)) setOpen(item.id, false);
        else target = parentId;
        break;
      case 'Enter':
        select(item);
        if (branch && !item.disabled) setOpen(item.id, !open.has(item.id));
        break;
      case ' ':
        select(item);
        break;
      default: {
        if (event.key.length !== 1 || event.key === ' ') return;
        const char = event.key.toLowerCase();
        const order = [...visible.slice(index + 1), ...visible.slice(0, index + 1)];
        target = order.find((v) => text(v.item).startsWith(char))?.item.id;
        if (!target) return;
      }
    }
    event.preventDefault();
    if (target) focus(target);
  }

  return (
    <ul role="tree" className={cx('pxl-tree-view', className)} onKeyDown={handleKeyDown} {...rest}>
      {visible.map(({ item, branch, depth, posinset, setsize }) => {
        const isOpen = branch && open.has(item.id);
        return (
          <li
            key={item.id}
            ref={nodeRef(item.id)}
            role="treeitem"
            className="pxl-tree-view__item"
            style={{ '--_depth': depth - 1 } as CSSProperties}
            tabIndex={item.id === tabStop ? 0 : -1}
            aria-level={depth}
            aria-setsize={setsize}
            aria-posinset={posinset}
            aria-expanded={branch ? isOpen : undefined}
            aria-selected={item.disabled ? undefined : item.id === value}
            aria-disabled={item.disabled || undefined}
            data-state={branch ? (isOpen ? 'open' : 'closed') : undefined}
            onFocus={() => setFocused(item.id)}
            onClick={() => {
              focus(item.id);
              select(item);
              if (branch && !item.disabled) setOpen(item.id, !isOpen);
            }}
          >
            <span className="pxl-tree-view__toggle" aria-hidden="true">
              {branch && <ChevronRightIcon />}
            </span>
            {item.icon && (
              <span className="pxl-tree-view__icon" aria-hidden="true">
                {item.icon}
              </span>
            )}
            <span className="pxl-tree-view__label">{item.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
