import { MenuItem } from '@pablo-v/menu';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { ContextMenu } from './ContextMenu.js';
import '@pablo-v/menu/style.css';
import './context-menu.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

function render(ui: React.ReactNode) {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(ui);
}

describe('ContextMenu with a real keyboard', () => {
  it('opens with Shift+F10 on the focused target and Escape returns focus', async () => {
    render(
      <ContextMenu
        aria-label="File actions"
        content={
          <>
            <MenuItem>Copy</MenuItem>
            <MenuItem>Share</MenuItem>
          </>
        }
      >
        <div tabIndex={0}>File</div>
      </ContextMenu>,
    );
    const target = page.getByText('File');
    await userEvent.keyboard('{Tab}');
    await expect.element(target).toHaveFocus();

    await userEvent.keyboard('{Shift>}{F10}{/Shift}');
    await expect.element(page.getByRole('menuitem', { name: 'Copy' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect.element(page.getByRole('menuitem', { name: 'Share' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
    await expect.element(target).toHaveFocus();
  });
});
