import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { Chip } from './Chip.js';
import './chip.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

const long = 'customer-success-escalations-europe-west-and-middle-east';

describe('Chip with a long label', () => {
  it.each([
    ['static', {}],
    ['selectable', { selected: false }],
  ])('stays inside a narrow container as a %s chip', async (_kind, props) => {
    root = createRoot(document.body.appendChild(document.createElement('div')));
    root.render(
      <div data-testid="box" style={{ width: 160 }}>
        <Chip {...props} onRemove={() => {}}>
          {long}
        </Chip>
      </div>,
    );
    const remove = page.getByRole('button', { name: `Remove ${long}` });
    await expect.element(remove).toBeVisible();
    const box = page.getByTestId('box').element().getBoundingClientRect();
    const chip = (remove.element().closest('.pxl-chip') as HTMLElement).getBoundingClientRect();
    expect(chip.right).toBeLessThanOrEqual(box.right + 0.5);
    // The remove button overlaps the chip's 1px border by design, to reach the 24px target.
    expect(remove.element().getBoundingClientRect().right).toBeLessThanOrEqual(box.right + 1.5);
  });
});
