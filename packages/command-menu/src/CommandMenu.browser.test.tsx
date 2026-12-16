import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { CommandMenu } from './CommandMenu.js';
import './command-menu.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

function render(ui: React.ReactNode) {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(ui);
}

describe('CommandMenu with a real keyboard', () => {
  it('opens with Ctrl+K, runs a command with arrows and Enter, and returns focus', async () => {
    const ran: string[] = [];
    render(
      <>
        <button type="button">Before</button>
        <CommandMenu
          commands={[
            { id: 'deploy', label: 'Deploy', onSelect: () => ran.push('deploy') },
            { id: 'logs', label: 'Open logs', onSelect: () => ran.push('logs') },
          ]}
        />
      </>,
    );
    const before = page.getByRole('button', { name: 'Before' });
    await userEvent.keyboard('{Tab}');
    await expect.element(before).toHaveFocus();
    await userEvent.keyboard('{Control>}k{/Control}');
    const input = page.getByRole('combobox', { name: 'Search commands' });
    await expect.element(input).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(ran).toEqual(['logs']);
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    await expect.element(before).toHaveFocus();
  });
});
