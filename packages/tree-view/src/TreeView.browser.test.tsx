import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { cdp, page, userEvent } from 'vitest/browser';
import { TreeView } from './TreeView.js';
import './tree-view.css';

let root: Root | undefined;
afterEach(async () => {
  root?.unmount();
  document.body.replaceChildren();
  await cdp().send('Emulation.setEmulatedMedia', { features: [] });
});

it('keeps the hovered selected row readable in forced colors', async () => {
  await cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'forced-colors', value: 'active' }],
  });
  const host = document.body.appendChild(document.createElement('div'));
  // Without the tokens stylesheet the hover fill would be transparent either way.
  host.style.setProperty('--pxl-gray-100', 'rgb(1, 2, 3)');
  host.style.setProperty('--pxl-fg-muted', 'rgb(4, 5, 6)');
  root = createRoot(host);
  root.render(
    <TreeView
      aria-label="Files"
      defaultValue="src"
      items={[{ id: 'src', label: 'src', icon: <svg />, children: [{ id: 'a', label: 'a' }] }]}
    />,
  );
  const row = page.getByText('src');
  await userEvent.hover(row);
  const item = row.element().closest('.pxl-tree-view__item') as HTMLElement;
  expect(item.matches(':hover')).toBe(true);

  const swatch = host.appendChild(document.createElement('i'));
  swatch.style.cssText = 'background: Highlight; color: HighlightText; forced-color-adjust: none';
  const { backgroundColor, color } = getComputedStyle(swatch);
  await expect.poll(() => getComputedStyle(item).backgroundColor).toBe(backgroundColor);
  for (const part of ['toggle', 'icon'])
    expect(
      getComputedStyle(item.querySelector(`.pxl-tree-view__${part}`) as HTMLElement).color,
    ).toBe(color);
});
