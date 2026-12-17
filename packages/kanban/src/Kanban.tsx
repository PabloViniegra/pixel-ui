'use client';

import { cx, isRtl, useControllableState } from '@pablo-v/core';
import { Dropdown, MenuItem, MenuSeparator } from '@pablo-v/menu';
import { MoreIcon } from '@pablo-v/pixel-icons';
import {
  type ComponentPropsWithRef,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

export interface KanbanColumn<T> {
  id: string;
  /** Plain text: it names the column's list and is read out when cards move. */
  title: string;
  items: T[];
}

export interface KanbanPosition {
  columnId: string;
  index: number;
}

export interface KanbanMoveDetails<T> {
  item: T;
  from: KanbanPosition;
  to: KanbanPosition;
}

/** Where a card sits, as read out to screen readers. `position` is 1-based. */
export interface KanbanPlace {
  column: string;
  position: number;
  total: number;
}

export interface KanbanMessages {
  handleLabel: (label: string) => string;
  instructions: string;
  pickedUp: (label: string, place: KanbanPlace) => string;
  moved: (label: string, place: KanbanPlace) => string;
  dropped: (label: string, place: KanbanPlace) => string;
  cancelled: (label: string, place: KanbanPlace) => string;
  menuLabel: (label: string) => string;
  moveUp: string;
  moveDown: string;
  moveTo: (column: string) => string;
}

const where = ({ column, position, total }: KanbanPlace) =>
  `${column}, position ${position} of ${total}`;

const defaultMessages: KanbanMessages = {
  handleLabel: (label) => `Move ${label}`,
  instructions: 'Press Space to pick up. Arrow keys move, Space drops, Escape cancels.',
  pickedUp: (label, place) => `Picked up ${label}. ${where(place)}.`,
  moved: (label, place) => `${label}: ${where(place)}.`,
  dropped: (label, place) => `Dropped ${label} in ${where(place)}.`,
  cancelled: (label, place) => `Move cancelled. ${label} is back in ${where(place)}.`,
  menuLabel: (label) => `Move options for ${label}`,
  moveUp: 'Move up',
  moveDown: 'Move down',
  moveTo: (column) => `Move to ${column}`,
};

export interface KanbanProps<T extends { id: string }>
  extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'defaultValue'> {
  /** Columns and their cards (controlled). */
  value?: KanbanColumn<T>[];
  /** Initial columns when uncontrolled. */
  defaultValue?: KanbanColumn<T>[];
  /** Called once per completed move, with the new columns and where the card went. */
  onValueChange?: (value: KanbanColumn<T>[], details: KanbanMoveDetails<T>) => void;
  /** Plain-text name of a card, for its move handle and announcements. */
  getItemLabel: (item: T) => string;
  /** Renders a card's content. */
  children: (item: T) => ReactNode;
  /** Visible and announced text, for translation. */
  messages?: Partial<KanbanMessages>;
}

/** A keyboard move in progress. Only the target is kept, so updates to `value` meanwhile are not lost. */
interface Grab {
  id: string;
  to: KanbanPosition | null;
}

export function Kanban<T extends { id: string }>({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  getItemLabel,
  children,
  messages: messagesProp,
  className,
  ...rest
}: KanbanProps<T>) {
  const messages = { ...defaultMessages, ...messagesProp };
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: undefined,
  });
  const [grab, setGrab] = useState<Grab | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<KanbanPosition | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [landed, setLanded] = useState<string | null>(null);
  const handles = useRef(new Map<string, HTMLButtonElement>());
  const menus = useRef(new Map<string, HTMLButtonElement>());
  const focusOnRelease = useRef<string>(undefined);
  const menuMove = useRef<{ id: string; to: KanbanPosition }>(undefined);
  const uid = useId();
  const instructionsId = `${uid}-instructions`;
  const target = grab && resolve(value, grab);
  const columns = grab && target ? move(value, grab.id, target) : value;

  // Moving a card to another column remounts its handle; keep focus on it.
  useEffect(() => {
    const id = grab?.id ?? focusOnRelease.current;
    focusOnRelease.current = undefined;
    if (id !== undefined) handles.current.get(id)?.focus();
  }, [grab]);

  // A card moved to another column from its menu remounts, taking the focused trigger with it.
  // A controlled parent may reject the move or confirm it late, so act only once the card is there,
  // and only take focus back if it was lost, never from wherever the user went meanwhile.
  useEffect(() => {
    const pending = menuMove.current;
    menuMove.current = undefined;
    const at = pending && locate(value, pending.id);
    if (!pending || at?.columnId !== pending.to.columnId || at.index !== pending.to.index) return;
    setLanded(pending.id);
    const active = document.activeElement;
    if (!active || active === document.body) menus.current.get(pending.id)?.focus();
  }, [value]);

  const commit = (next: KanbanColumn<T>[], from: KanbanPosition, to: KanbanPosition) => {
    const item = itemAt(next, to);
    if (!item || (from.columnId === to.columnId && from.index === to.index)) return;
    setValue(next);
    onValueChange?.(next, { item, from, to });
  };

  const placeOf = (cols: KanbanColumn<T>[], id: string): KanbanPlace | null => {
    const at = locate(cols, id);
    const column = at && cols.find((c) => c.id === at.columnId);
    return at && column
      ? { column: column.title, position: at.index + 1, total: column.items.length }
      : null;
  };

  const say = (
    message: (label: string, place: KanbanPlace) => string,
    cols: KanbanColumn<T>[],
    item: T,
  ) => {
    const place = placeOf(cols, item.id);
    if (place) setAnnouncement(message(getItemLabel(item), place));
  };

  const pickUp = (item: T) => {
    setGrab({ id: item.id, to: null });
    say(messages.pickedUp, value, item);
  };

  // Applied to the latest `value`: cards added or moved by someone else during the move survive.
  const drop = (item: T) => {
    if (!grab) return;
    const from = locate(value, grab.id);
    focusOnRelease.current = grab.id;
    setGrab(null);
    if (from && target) commit(columns, from, target);
    say(messages.dropped, columns, item);
  };

  const cancel = (item: T) => {
    if (!grab) return;
    focusOnRelease.current = grab.id;
    setGrab(null);
    say(messages.cancelled, value, item);
  };

  const moveFromMenu = (item: T, to: KanbanPosition) => {
    const from = locate(value, item.id);
    if (!from) return;
    const next = move(value, item.id, to);
    menuMove.current = { id: item.id, to };
    commit(next, from, to);
    say(messages.moved, next, item);
  };

  const step = (event: KeyboardEvent<HTMLButtonElement>, item: T) => {
    if (!grab) return;
    const at = locate(columns, grab.id);
    if (!at) return;
    const columnIndex = columns.findIndex((c) => c.id === at.columnId);
    const length = columns[columnIndex]?.items.length ?? 0;
    const rtl = isRtl(event.currentTarget);
    const sideways = (delta: number) => {
      const target = columns[columnIndex + (rtl ? -delta : delta)];
      return target && { columnId: target.id, index: Math.min(at.index, target.items.length) };
    };
    const to: KanbanPosition | undefined = {
      ArrowUp: { columnId: at.columnId, index: Math.max(at.index - 1, 0) },
      ArrowDown: { columnId: at.columnId, index: Math.min(at.index + 1, length - 1) },
      ArrowLeft: sideways(-1),
      ArrowRight: sideways(1),
    }[event.key];
    if (!to) return;
    event.preventDefault();
    if (to.columnId === at.columnId && to.index === at.index) return;
    setGrab({ ...grab, to });
    say(messages.moved, move(columns, grab.id, to), item);
  };

  const onHandleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, item: T) => {
    if (event.key === ' ' || event.key === 'Enter') {
      // Handled here so the click that Space or Enter would fire does not toggle a second time.
      event.preventDefault();
      if (grab) drop(item);
      else pickUp(item);
    } else if (event.key === 'Escape' && grab) {
      event.preventDefault();
      cancel(item);
    } else if (event.key === 'Tab' && grab) {
      drop(item);
    } else {
      step(event, item);
    }
  };

  const dropIndex = (event: DragEvent<HTMLUListElement>) => {
    const cards = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-item-id]'));
    const index = cards.findIndex((card) => {
      const rect = card.getBoundingClientRect();
      return event.clientY < rect.top + rect.height / 2;
    });
    return index === -1 ? cards.length : index;
  };

  const onDrop = (event: DragEvent<HTMLUListElement>, columnId: string) => {
    if (!drag) return;
    event.preventDefault();
    const from = locate(value, drag);
    const index = dropIndex(event);
    setDrag(null);
    setOver(null);
    if (!from) return;
    const to = {
      columnId,
      index: from.columnId === columnId && index > from.index ? index - 1 : index,
    };
    if (to.columnId !== from.columnId || to.index !== from.index) setLanded(drag);
    commit(move(value, drag, to), from, to);
  };

  const dragFrom = drag ? locate(value, drag) : null;
  // A marker right above or below the dragged card would not move it, so none is shown there.
  const showMarker = (columnId: string, index: number) =>
    over?.columnId === columnId &&
    over.index === index &&
    !(
      dragFrom?.columnId === columnId &&
      (index === dragFrom.index || index === dragFrom.index + 1)
    );

  return (
    <div className={cx('pxl-kanban', className)} {...rest}>
      {columns.map((column) => {
        const titleId = `${uid}-${column.id}`;
        return (
          <div
            key={column.id}
            className="pxl-kanban__column"
            data-drop-target={(drag && over?.columnId === column.id) || undefined}
          >
            <div className="pxl-kanban__header">
              <span id={titleId} className="pxl-kanban__title">
                {column.title}
              </span>
              <span className="pxl-kanban__count" aria-hidden="true">
                {column.items.length}
              </span>
            </div>
            <ul
              className="pxl-kanban__list"
              aria-labelledby={titleId}
              data-drop-end={showMarker(column.id, column.items.length) || undefined}
              onDragOver={(event) => {
                if (!drag) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                const index = dropIndex(event);
                if (over?.columnId !== column.id || over.index !== index) {
                  setOver({ columnId: column.id, index });
                }
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null))
                  setOver(null);
              }}
              onDrop={(event) => onDrop(event, column.id)}
            >
              {column.items.map((item, index) => {
                const grabbed = grab?.id === item.id;
                const label = getItemLabel(item);
                const last = column.items.length - 1;
                return (
                  <li
                    key={item.id}
                    className="pxl-kanban__card"
                    data-item-id={item.id}
                    data-grabbed={grabbed || undefined}
                    data-dragging={drag === item.id || undefined}
                    data-drop-before={showMarker(column.id, index) || undefined}
                    data-landed={landed === item.id || undefined}
                    onAnimationEnd={(event) => {
                      if (event.target === event.currentTarget) setLanded(null);
                    }}
                    draggable={!grab}
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = 'move';
                      event.dataTransfer.setData('text/plain', label);
                      setDrag(item.id);
                    }}
                    onDragEnd={() => {
                      setDrag(null);
                      setOver(null);
                    }}
                  >
                    <button
                      ref={(el) => {
                        if (el) handles.current.set(item.id, el);
                        return () => {
                          handles.current.delete(item.id);
                        };
                      }}
                      type="button"
                      className="pxl-kanban__handle"
                      aria-label={messages.handleLabel(label)}
                      aria-describedby={instructionsId}
                      aria-pressed={grabbed}
                      onKeyDown={(event) => onHandleKeyDown(event, item)}
                      onClick={() => (grabbed ? drop(item) : pickUp(item))}
                    >
                      <span className="pxl-kanban__grip" aria-hidden="true" />
                    </button>
                    <div className="pxl-kanban__content">{children(item)}</div>
                    {/* Drag-free alternative for touch and pointer users (WCAG 2.5.7). */}
                    <Dropdown
                      align="end"
                      trigger={
                        <button
                          ref={(el) => {
                            if (el) menus.current.set(item.id, el);
                            return () => {
                              menus.current.delete(item.id);
                            };
                          }}
                          type="button"
                          className="pxl-kanban__menu"
                          aria-label={messages.menuLabel(label)}
                          disabled={!!grab}
                        >
                          <MoreIcon aria-hidden="true" />
                        </button>
                      }
                    >
                      <MenuItem
                        disabled={index === 0}
                        onSelect={() =>
                          moveFromMenu(item, { columnId: column.id, index: index - 1 })
                        }
                      >
                        {messages.moveUp}
                      </MenuItem>
                      <MenuItem
                        disabled={index === last}
                        onSelect={() =>
                          moveFromMenu(item, { columnId: column.id, index: index + 1 })
                        }
                      >
                        {messages.moveDown}
                      </MenuItem>
                      {columns.length > 1 && <MenuSeparator />}
                      {columns
                        .filter((c) => c.id !== column.id)
                        .map((c) => (
                          <MenuItem
                            key={c.id}
                            onSelect={() =>
                              moveFromMenu(item, { columnId: c.id, index: c.items.length })
                            }
                          >
                            {messages.moveTo(c.title)}
                          </MenuItem>
                        ))}
                    </Dropdown>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      <div id={instructionsId} hidden>
        {messages.instructions}
      </div>
      <div className="pxl-visually-hidden" aria-live="assertive" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
}

function locate<T extends { id: string }>(
  columns: KanbanColumn<T>[],
  id: string,
): KanbanPosition | null {
  for (const column of columns) {
    const index = column.items.findIndex((item) => item.id === id);
    if (index !== -1) return { columnId: column.id, index };
  }
  return null;
}

/** Where a keyboard move would put the card in `columns`, or `null` if it or its target is gone. */
function resolve<T extends { id: string }>(
  columns: KanbanColumn<T>[],
  grab: Grab,
): KanbanPosition | null {
  const from = grab.to && locate(columns, grab.id);
  const column = grab.to && columns.find((c) => c.id === grab.to?.columnId);
  if (!grab.to || !from || !column) return null;
  const room = column.items.length - (column.id === from.columnId ? 1 : 0);
  return { columnId: column.id, index: Math.min(grab.to.index, room) };
}

function itemAt<T>(columns: KanbanColumn<T>[], at: KanbanPosition): T | undefined {
  return columns.find((c) => c.id === at.columnId)?.items[at.index];
}

/** Moves a card; `to.index` counts positions after the card is taken out. */
function move<T extends { id: string }>(
  columns: KanbanColumn<T>[],
  id: string,
  to: KanbanPosition,
): KanbanColumn<T>[] {
  const from = locate(columns, id);
  const item = from && itemAt(columns, from);
  if (!item) return columns;
  return columns.map((column) => {
    const items = column.items.filter((i) => i.id !== id);
    if (column.id === to.columnId) items.splice(to.index, 0, item);
    return items.length === column.items.length && column.id !== to.columnId
      ? column
      : { ...column, items };
  });
}
