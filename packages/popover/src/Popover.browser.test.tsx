import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Popover } from './Popover.js';
import './popover.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

function render(ui: React.ReactNode) {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(ui);
}

describe('Popover with a real keyboard', () => {
  it('moves focus into the panel, Tab reaches its controls, Escape returns to the trigger', async () => {
    render(
      <>
        <Popover trigger={<button type="button">Filters</button>} label="Filters">
          <input aria-label="Branch" />
        </Popover>
        <button type="button">After</button>
      </>,
    );
    const trigger = page.getByRole('button', { name: 'Filters' });
    await userEvent.keyboard('{Tab}{Enter}');
    const panel = page.getByRole('dialog', { name: 'Filters' });
    await expect.element(panel).toHaveFocus();
    await userEvent.keyboard('{Tab}');
    await expect.element(page.getByRole('textbox', { name: 'Branch' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect.element(panel).not.toBeInTheDocument();
    await expect.element(trigger).toHaveFocus();
  });

  it('closes when Tab moves focus past its last control', async () => {
    render(
      <>
        <Popover trigger={<button type="button">Filters</button>} label="Filters">
          <input aria-label="Branch" />
        </Popover>
        <button type="button">After</button>
      </>,
    );
    await userEvent.keyboard('{Tab}{Enter}{Tab}{Tab}');
    await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus();
    await expect.element(page.getByRole('dialog', { name: 'Filters' })).not.toBeInTheDocument();
  });

  it('aligns start with the right edge of the trigger in right-to-left', async () => {
    render(
      <div dir="rtl" style={{ paddingInline: 16 }}>
        <Popover trigger={<button type="button">Filters</button>} label="Filters" align="start">
          <p style={{ width: 240, margin: 0 }}>Wide content</p>
        </Popover>
      </div>,
    );
    const trigger = page.getByRole('button', { name: 'Filters' });
    await userEvent.click(trigger);
    const panel = page.getByRole('dialog', { name: 'Filters' });
    await expect.element(panel).toBeVisible();
    const t = trigger.element().getBoundingClientRect();
    await expect
      .poll(() => Math.abs(panel.element().getBoundingClientRect().right - t.right))
      .toBeLessThan(2);
  });
});
