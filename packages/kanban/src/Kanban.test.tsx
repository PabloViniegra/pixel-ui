import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Kanban, type KanbanColumn } from './Kanban.js';

interface Task {
  id: string;
  title: string;
}

const board: KanbanColumn<Task>[] = [
  {
    id: 'todo',
    title: 'To do',
    items: [
      { id: 't1', title: 'Write docs' },
      { id: 't2', title: 'Fix login' },
    ],
  },
  { id: 'doing', title: 'Doing', items: [{ id: 't3', title: 'Ship v2' }] },
  { id: 'done', title: 'Done', items: [] },
];

function renderBoard(onValueChange = vi.fn()) {
  render(
    <Kanban
      aria-label="Sprint"
      defaultValue={board}
      onValueChange={onValueChange}
      getItemLabel={(task) => task.title}
    >
      {(task) => task.title}
    </Kanban>,
  );
  return onValueChange;
}

const titles = (list: string) =>
  Array.from(
    screen.getByRole('list', { name: list }).querySelectorAll('li'),
    (li) => li.textContent,
  );

describe('Kanban', () => {
  it('names each column list and each card handle', () => {
    renderBoard();
    expect(screen.getByRole('list', { name: 'To do' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Done' })).toBeInTheDocument();
    const handle = screen.getByRole('button', { name: 'Move Write docs' });
    expect(handle).toHaveAccessibleDescription(/Press Space to pick up/);
    expect(handle).toHaveAttribute('aria-pressed', 'false');
  });

  it('moves a card with the keyboard and reports one change on drop', () => {
    const onValueChange = renderBoard();
    const handle = screen.getByRole('button', { name: 'Move Write docs' });
    handle.focus();
    fireEvent.keyDown(handle, { key: ' ' });
    expect(screen.getByRole('button', { name: 'Move Write docs' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText(/Picked up Write docs\. To do, position 1 of 2/)).toBeInTheDocument();

    fireEvent.keyDown(handle, { key: 'ArrowDown' });
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(titles('Doing')).toEqual(['Ship v2', 'Write docs']);
    expect(screen.getByText('Write docs: Doing, position 2 of 2.')).toBeInTheDocument();
    expect(onValueChange).not.toHaveBeenCalled();

    const moved = screen.getByRole('button', { name: 'Move Write docs' });
    expect(moved).toHaveFocus();
    fireEvent.keyDown(moved, { key: 'Enter' });
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.lastCall?.[1]).toEqual({
      item: { id: 't1', title: 'Write docs' },
      from: { columnId: 'todo', index: 0 },
      to: { columnId: 'doing', index: 1 },
    });
    expect(titles('To do')).toEqual(['Fix login']);
  });

  it('puts the card back on Escape', () => {
    const onValueChange = renderBoard();
    const handle = screen.getByRole('button', { name: 'Move Fix login' });
    fireEvent.keyDown(handle, { key: ' ' });
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    fireEvent.keyDown(screen.getByRole('button', { name: 'Move Fix login' }), { key: 'Escape' });
    expect(titles('To do')).toEqual(['Write docs', 'Fix login']);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByText(/Move cancelled\. Fix login is back in To do/)).toBeInTheDocument();
  });

  it('drops a dragged card into another column', () => {
    const onValueChange = renderBoard();
    const card = screen.getByText('Fix login').closest('li') as HTMLElement;
    const done = screen.getByRole('list', { name: 'Done' });
    const dataTransfer = { setData: vi.fn(), effectAllowed: '', dropEffect: '' };
    fireEvent.dragStart(card, { dataTransfer });
    fireEvent.dragOver(done, { dataTransfer });
    expect(done).toHaveAttribute('data-drop-end');
    fireEvent.drop(done, { dataTransfer });
    expect(titles('Done')).toEqual(['Fix login']);
    expect(onValueChange.mock.lastCall?.[1].to).toEqual({ columnId: 'done', index: 0 });
  });

  it('ignores a drop that leaves the card where it was', () => {
    const onValueChange = renderBoard();
    const card = screen.getByText('Ship v2').closest('li') as HTMLElement;
    const doing = screen.getByRole('list', { name: 'Doing' });
    const dataTransfer = { setData: vi.fn(), effectAllowed: '', dropEffect: '' };
    fireEvent.dragStart(card, { dataTransfer });
    fireEvent.dragOver(doing, { dataTransfer });
    expect(doing).not.toHaveAttribute('data-drop-end');
    fireEvent.drop(doing, { dataTransfer });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('applies a keyboard move to cards that arrived while it was in progress', () => {
    const onValueChange = vi.fn();
    const view = (value: KanbanColumn<Task>[]) => (
      <Kanban
        aria-label="Sprint"
        value={value}
        onValueChange={onValueChange}
        getItemLabel={(task) => task.title}
      >
        {(task) => task.title}
      </Kanban>
    );
    const { rerender } = render(view(board));
    const handle = screen.getByRole('button', { name: 'Move Write docs' });
    fireEvent.keyDown(handle, { key: ' ' });
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    const [todo, doing, done] = board as [
      KanbanColumn<Task>,
      KanbanColumn<Task>,
      KanbanColumn<Task>,
    ];
    const live = [
      todo,
      { ...doing, items: [...doing.items, { id: 't4', title: 'Realtime card' }] },
      done,
    ];
    rerender(view(live));
    expect(titles('Doing')).toEqual(['Write docs', 'Ship v2', 'Realtime card']);
    fireEvent.keyDown(screen.getByRole('button', { name: 'Move Write docs' }), { key: ' ' });
    const [next] = onValueChange.mock.lastCall ?? [];
    expect(next[1].items.map((t: Task) => t.id)).toEqual(['t1', 't3', 't4']);
    expect(next[0].items.map((t: Task) => t.id)).toEqual(['t2']);
  });

  it('cancels a keyboard move whose card was removed meanwhile', () => {
    const onValueChange = vi.fn();
    const view = (value: KanbanColumn<Task>[]) => (
      <Kanban
        aria-label="Sprint"
        value={value}
        onValueChange={onValueChange}
        getItemLabel={(task) => task.title}
      >
        {(task) => task.title}
      </Kanban>
    );
    const { rerender } = render(view(board));
    const handle = screen.getByRole('button', { name: 'Move Write docs' });
    fireEvent.keyDown(handle, { key: ' ' });
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    rerender(view(board.map((c) => ({ ...c, items: c.items.filter((t) => t.id !== 't1') }))));
    expect(screen.queryByRole('button', { name: 'Move Write docs' })).not.toBeInTheDocument();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('moves a card from its menu without dragging', () => {
    const onValueChange = renderBoard();
    const menu = () => screen.getByRole('button', { name: 'Move options for Write docs' });
    fireEvent.click(menu());
    expect(screen.getByRole('menuitem', { name: 'Move up' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    fireEvent.click(screen.getByRole('menuitem', { name: 'Move down' }));
    expect(titles('To do')).toEqual(['Fix login', 'Write docs']);
    expect(menu()).toHaveFocus();

    fireEvent.click(menu());
    fireEvent.click(screen.getByRole('menuitem', { name: 'Move to Done' }));
    expect(titles('Done')).toEqual(['Write docs']);
    expect(onValueChange.mock.lastCall?.[1]).toEqual({
      item: { id: 't1', title: 'Write docs' },
      from: { columnId: 'todo', index: 1 },
      to: { columnId: 'done', index: 0 },
    });
    expect(menu()).toHaveFocus();
  });

  it('neither highlights nor refocuses a menu move the controlled parent rejected', () => {
    const view = (value: KanbanColumn<Task>[]) => (
      <Kanban aria-label="Sprint" value={value} getItemLabel={(task) => task.title}>
        {(task) => task.title}
      </Kanban>
    );
    const { rerender } = render(view(board));
    fireEvent.click(screen.getByRole('button', { name: 'Move options for Write docs' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Move to Done' }));
    const elsewhere = screen.getByRole('button', { name: 'Move Ship v2' });
    elsewhere.focus();
    const [todo, doing, done] = board as [
      KanbanColumn<Task>,
      KanbanColumn<Task>,
      KanbanColumn<Task>,
    ];
    rerender(view([todo, doing, { ...done, items: [{ id: 't9', title: 'Realtime card' }] }]));
    expect(elsewhere).toHaveFocus();
    expect(document.querySelector('[data-landed]')).toBeNull();
  });

  it('highlights a late-confirmed menu move without pulling focus back', () => {
    const view = (value: KanbanColumn<Task>[]) => (
      <Kanban aria-label="Sprint" value={value} getItemLabel={(task) => task.title}>
        {(task) => task.title}
      </Kanban>
    );
    const { rerender } = render(view(board));
    fireEvent.click(screen.getByRole('button', { name: 'Move options for Write docs' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Move to Done' }));
    const elsewhere = screen.getByRole('button', { name: 'Move Ship v2' });
    elsewhere.focus();
    const [todo, doing, done] = board as [
      KanbanColumn<Task>,
      KanbanColumn<Task>,
      KanbanColumn<Task>,
    ];
    const [docs, ...rest] = todo.items as [Task, ...Task[]];
    rerender(view([{ ...todo, items: rest }, doing, { ...done, items: [docs] }]));
    expect(elsewhere).toHaveFocus();
    expect(screen.getByText('Write docs').closest('[data-landed]')).not.toBeNull();
  });
});
