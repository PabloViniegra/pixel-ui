import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { Text } from './Text.js';
import './typography.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

describe('Text truncate', () => {
  it.each(['p', 'span', 'strong'] as const)('cuts a long %s at its max width', async (as) => {
    root = createRoot(document.body.appendChild(document.createElement('div')));
    root.render(
      <Text as={as} truncate data-testid="text" style={{ maxWidth: 120 }}>
        A long deployment name that cannot fit on one line
      </Text>,
    );
    const text = page.getByTestId('text');
    await expect.element(text).toBeInTheDocument();
    const el = text.element() as HTMLElement;
    expect(el.getBoundingClientRect().width).toBeLessThanOrEqual(120);
    expect(el.getClientRects()).toHaveLength(1);
    expect(el.scrollWidth).toBeGreaterThan(el.clientWidth);
  });
});
