import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { HoverCard } from './HoverCard.js';
import './hover-card.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

function render(ui: React.ReactNode) {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(ui);
}

describe('HoverCard with a real keyboard', () => {
  it('opens on keyboard focus, lets Tab reach its content and closes on Escape', async () => {
    render(
      <HoverCard
        content={
          <a href="#profile" aria-label="Full profile">
            Profile
          </a>
        }
      >
        <a href="#ada">@ada</a>
      </HoverCard>,
    );
    await userEvent.keyboard('{Tab}');
    await expect.element(page.getByRole('link', { name: '@ada' })).toHaveFocus();
    await expect.element(page.getByRole('link', { name: 'Full profile' })).toBeVisible();
    await userEvent.keyboard('{Tab}');
    await expect.element(page.getByRole('link', { name: 'Full profile' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect.element(page.getByRole('link', { name: 'Full profile' })).not.toBeInTheDocument();
  });
});
