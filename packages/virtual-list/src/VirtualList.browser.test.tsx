import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { VirtualList } from './VirtualList.js';
import './virtual-list.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

const items = Array.from({ length: 10_000 }, (_, i) => `Row ${i + 1}`);

describe('VirtualList layout', () => {
  it('fills the viewport, scrolls the full height and resizes the window', async () => {
    root = createRoot(document.body.appendChild(document.createElement('div')));
    root.render(
      <VirtualList
        aria-label="Rows"
        items={items}
        itemSize={24}
        overscan={0}
        style={{ height: 240 }}
      >
        {(item) => item}
      </VirtualList>,
    );
    const list = page.getByRole('list', { name: 'Rows' });
    await expect.element(list).toBeVisible();
    const el = list.element() as HTMLElement;

    expect(el.scrollHeight).toBe(240_000);
    expect(el.querySelectorAll('[role="listitem"]')).toHaveLength(11);

    el.scrollTop = el.scrollHeight;
    await expect.element(page.getByText('Row 10000')).toBeVisible();

    el.style.height = '360px';
    await expect.poll(() => el.querySelectorAll('[role="listitem"]').length).toBe(15);
  });
});
