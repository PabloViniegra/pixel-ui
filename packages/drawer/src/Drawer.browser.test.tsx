import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Drawer } from './Drawer.js';
import './drawer.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

function render(ui: React.ReactNode) {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(ui);
}

describe('Drawer with a real keyboard', () => {
  it('traps focus while open, and Escape returns it to the trigger', async () => {
    render(
      <Drawer title="Deployment settings" trigger={<button type="button">Open settings</button>}>
        <input aria-label="Branch" />
      </Drawer>,
    );
    const trigger = page.getByRole('button', { name: 'Open settings' });
    await userEvent.keyboard('{Tab}{Enter}');
    const drawer = page.getByRole('dialog', { name: 'Deployment settings' });
    await expect.element(drawer).toBeVisible();
    expect(drawer.element().contains(document.activeElement)).toBe(true);

    // Tabbing past the last control must stay inside the modal.
    await userEvent.keyboard('{Tab}{Tab}{Tab}');
    expect(drawer.element().contains(document.activeElement)).toBe(true);

    await userEvent.keyboard('{Escape}');
    await expect.element(drawer).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });
});
