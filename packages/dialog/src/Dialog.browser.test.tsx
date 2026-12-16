import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Dialog } from './Dialog.js';
import './dialog.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

function render(ui: React.ReactNode) {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(ui);
}

describe('Dialog with a real keyboard', () => {
  it('closes on Escape and returns focus to its trigger', async () => {
    render(
      <Dialog title="Deployment details" trigger={<button type="button">View deployment</button>}>
        <button type="button">Inside</button>
      </Dialog>,
    );
    const trigger = page.getByRole('button', { name: 'View deployment' });
    await userEvent.keyboard('{Tab}');
    await expect.element(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const dialog = page.getByRole('dialog', { name: 'Deployment details' });
    await expect.element(dialog).toBeVisible();
    expect(dialog.element().contains(document.activeElement)).toBe(true);

    await userEvent.keyboard('{Escape}');
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });

  it('closes nested dialogs one at a time, restoring focus at each level', async () => {
    render(
      <Dialog title="Project settings" trigger={<button type="button">Settings</button>}>
        <Dialog title="Rename project" trigger={<button type="button">Rename</button>}>
          <input aria-label="Name" />
        </Dialog>
      </Dialog>,
    );
    const outerTrigger = page.getByRole('button', { name: 'Settings' });
    await userEvent.keyboard('{Tab}{Enter}');
    const outer = page.getByRole('dialog', { name: 'Project settings' });
    await expect.element(outer).toBeVisible();

    const innerTrigger = page.getByRole('button', { name: 'Rename' });
    innerTrigger.element().focus();
    await userEvent.keyboard('{Enter}');
    const inner = page.getByRole('dialog', { name: 'Rename project' });
    await expect.element(inner).toBeVisible();

    await userEvent.keyboard('{Escape}');
    await expect.element(inner).not.toBeInTheDocument();
    await expect.element(outer).toBeVisible();
    await expect.element(innerTrigger).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect.element(outer).not.toBeInTheDocument();
    await expect.element(outerTrigger).toHaveFocus();
  });
});
