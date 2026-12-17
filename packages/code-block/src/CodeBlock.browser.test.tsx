import type { ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { CodeBlock } from './CodeBlock.js';
import './code-block.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

const long = `const url = 'https://example.com/${'segment/'.repeat(20)}';\nshort();`;

async function mount(node: ReactNode) {
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(
    <div data-testid="box" style={{ width: 280 }}>
      {node}
    </div>,
  );
  await expect.element(page.getByRole('button', { name: 'Copy code' })).toBeVisible();
  const box = page.getByTestId('box').element() as HTMLElement;
  const pre = box.querySelector('pre') as HTMLElement;
  return { box, pre };
}

describe('CodeBlock layout', () => {
  it('scrolls long lines inside the block and highlights the whole scrolled width', async () => {
    const { box, pre } = await mount(<CodeBlock code={long} highlightLines={[2]} lineNumbers />);
    expect(box.scrollWidth).toBeLessThanOrEqual(280);
    expect(pre.scrollWidth).toBeGreaterThan(pre.clientWidth);
    const mark = box.querySelector('mark') as HTMLElement;
    expect(mark.getBoundingClientRect().width).toBeGreaterThanOrEqual(pre.scrollWidth - 1);
    // The newline each line keeps must not add an empty row below it.
    const lineHeight = Number.parseFloat(getComputedStyle(pre).lineHeight);
    for (const line of box.querySelectorAll('.pxl-code-block__line')) {
      expect(line.getBoundingClientRect().height).toBeLessThan(lineHeight * 1.5);
    }
  });

  it('wraps long lines when asked', async () => {
    const { pre } = await mount(<CodeBlock code={long} wrap lineNumbers />);
    expect(pre.scrollWidth).toBeLessThanOrEqual(pre.clientWidth);
  });

  it('scrolls a long listing under a capped height while the header stays visible', async () => {
    const code = Array.from({ length: 60 }, (_, i) => `line ${i + 1}`).join('\n');
    const { box, pre } = await mount(
      <CodeBlock code={code} title="a.ts" style={{ maxHeight: 200 }} />,
    );
    const block = box.firstElementChild as HTMLElement;
    expect(block.getBoundingClientRect().height).toBeLessThanOrEqual(200);
    expect(pre.scrollHeight).toBeGreaterThan(pre.clientHeight);
    pre.scrollTop = pre.scrollHeight;
    await expect.element(page.getByRole('button', { name: 'Copy code' })).toBeInViewport();
  });
});
