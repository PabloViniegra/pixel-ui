import { useModalDialog } from '@pablo-v/core';
import { useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Tooltip } from './Tooltip.js';
import './tooltip.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

function render(ui: React.ReactNode) {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(ui);
}

function Modal({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  const props = useModalDialog(open, setOpen);
  return (
    <dialog aria-label="Settings" {...props}>
      {open && children}
    </dialog>
  );
}

describe('Tooltip with a real keyboard', () => {
  it('shows on keyboard focus and the first Escape inside a dialog only hides it', async () => {
    render(
      <Modal>
        <input aria-label="Token" />
        <Tooltip content="Copies the token">
          <button type="button">Copy</button>
        </Tooltip>
      </Modal>,
    );
    const dialog = page.getByRole('dialog', { name: 'Settings' });
    await expect.element(dialog).toBeVisible();
    (page.getByRole('textbox', { name: 'Token' }).element() as HTMLElement).focus();
    await userEvent.keyboard('{Tab}');
    await expect.element(page.getByRole('button', { name: 'Copy' })).toHaveFocus();
    await expect.element(page.getByRole('tooltip')).toBeVisible();

    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument();
    await expect.element(dialog).toBeVisible();
    const node = dialog.element() as HTMLDialogElement;

    await userEvent.keyboard('{Escape}');
    await expect.poll(() => node.open).toBe(false);
  });
});
