import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Dropdown, MenuItem } from './Menu.js';
import './menu.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

function render(ui: React.ReactNode) {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(ui);
}

const items = (
  <>
    <MenuItem>Rename</MenuItem>
    <MenuItem disabled>Duplicate</MenuItem>
    <MenuItem>Archive</MenuItem>
    <MenuItem tone="danger">Delete</MenuItem>
  </>
);

describe('Dropdown with a real keyboard', () => {
  it('opens from the trigger keys and moves with arrows, Home, End and typeahead', async () => {
    render(<Dropdown trigger={<button type="button">Actions</button>}>{items}</Dropdown>);
    const trigger = page.getByRole('button', { name: 'Actions' });
    await userEvent.keyboard('{Tab}{ArrowUp}');
    await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect.element(page.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(page.getByRole('menuitem', { name: 'Archive' })).toHaveFocus();
    await userEvent.keyboard('d');
    await expect.element(page.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });

  it('runs the focused item on Enter, closes and returns focus', async () => {
    const picked: string[] = [];
    render(
      <Dropdown trigger={<button type="button">Actions</button>}>
        <MenuItem onSelect={() => picked.push('rename')}>Rename</MenuItem>
      </Dropdown>,
    );
    await userEvent.keyboard('{Tab}{ArrowDown}{Enter}');
    expect(picked).toEqual(['rename']);
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'Actions' })).toHaveFocus();
  });

  it('opens upwards when the trigger sits at the bottom edge', async () => {
    render(
      <div style={{ position: 'fixed', bottom: 4, insetInlineStart: 4 }}>
        <Dropdown trigger={<button type="button">Actions</button>}>{items}</Dropdown>
      </div>,
    );
    await userEvent.click(page.getByRole('button', { name: 'Actions' }));
    const menu = page.getByRole('menu').element() as HTMLElement;
    await expect.poll(() => menu.dataset.side).toBe('top');
    const rect = menu.getBoundingClientRect();
    expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight);
    expect(rect.top).toBeGreaterThanOrEqual(0);
  });
});
