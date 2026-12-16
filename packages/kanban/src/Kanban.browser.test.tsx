import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Kanban, type KanbanColumn } from './Kanban.js';
import './kanban.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

interface Task {
  id: string;
  title: string;
}

const board: KanbanColumn<Task>[] = [
  { id: 'todo', title: 'To do', items: [{ id: 't1', title: 'Write docs' }] },
  { id: 'doing', title: 'Doing', items: [{ id: 't2', title: 'Ship v2' }] },
];

function mount(dir: 'ltr' | 'rtl') {
  const onValueChange = vi.fn();
  const host = document.body.appendChild(document.createElement('div'));
  host.dir = dir;
  root = createRoot(host);
  root.render(
    <Kanban defaultValue={board} onValueChange={onValueChange} getItemLabel={(t) => t.title}>
      {(task) => task.title}
    </Kanban>,
  );
  return onValueChange;
}

describe('Kanban in a real browser', () => {
  it('restores focus after cancelling a move to another column', async () => {
    const onValueChange = mount('ltr');
    const handle = page.getByRole('button', { name: 'Move Write docs' });
    await userEvent.click(handle);
    await userEvent.keyboard('{ArrowRight}');
    await expect
      .element(
        page.getByRole('list', { name: 'Doing' }).getByRole('button', { name: 'Move Write docs' }),
      )
      .toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect
      .element(
        page.getByRole('list', { name: 'To do' }).getByRole('button', { name: 'Move Write docs' }),
      )
      .toHaveFocus();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('toggles once per Space press, so a card is picked up and dropped', async () => {
    const onValueChange = mount('ltr');
    const handle = page.getByRole('button', { name: 'Move Write docs' });
    await userEvent.click(handle);
    await expect.element(handle).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{Escape}');
    await expect.element(handle).toHaveAttribute('aria-pressed', 'false');

    await userEvent.keyboard(' ');
    await expect.element(handle).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard('{ArrowRight}');
    await expect.element(handle).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect.element(handle).toHaveAttribute('aria-pressed', 'false');
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.lastCall?.[1].to).toEqual({ columnId: 'doing', index: 0 });
  });

  it('follows the reading direction for sideways moves', async () => {
    const onValueChange = mount('rtl');
    const handle = page.getByRole('button', { name: 'Move Write docs' });
    await userEvent.click(handle);
    await userEvent.keyboard('{ArrowLeft}');
    await userEvent.keyboard('{Enter}');
    expect(onValueChange.mock.lastCall?.[1].to).toEqual({ columnId: 'doing', index: 0 });
  });

  it('moves a card by dragging it above another', async () => {
    const onValueChange = mount('ltr');
    await userEvent.dragAndDrop(page.getByText('Write docs'), page.getByText('Ship v2'), {
      targetPosition: { x: 10, y: 2 },
    });
    expect(onValueChange.mock.lastCall?.[1].to).toEqual({ columnId: 'doing', index: 0 });
  });
});
