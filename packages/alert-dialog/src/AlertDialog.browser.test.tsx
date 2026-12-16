import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { AlertDialog } from './AlertDialog.js';
import '@pablo-v/button/style.css';
import './alert-dialog.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

function render(ui: React.ReactNode) {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(ui);
}

describe('AlertDialog with a real keyboard', () => {
  it('focuses Cancel, and Escape cancels and returns focus to its trigger', async () => {
    let confirmed = false;
    render(
      <AlertDialog
        title="Delete acme-web?"
        description="This permanently removes the project."
        trigger={<button type="button">Delete project</button>}
        onConfirm={() => {
          confirmed = true;
        }}
      />,
    );
    const trigger = page.getByRole('button', { name: 'Delete project' });
    await userEvent.keyboard('{Tab}{Enter}');
    const dialog = page.getByRole('alertdialog', { name: 'Delete acme-web?' });
    await expect.element(dialog).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Cancel' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect.element(dialog).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
    expect(confirmed).toBe(false);
  });
});
