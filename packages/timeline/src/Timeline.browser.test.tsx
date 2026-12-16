import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { Timeline, TimelineItem } from './Timeline.js';
import './timeline.css';

let root: Root | undefined;
afterEach(async () => {
  root?.unmount();
  document.body.replaceChildren();
  await page.viewport(414, 896);
});

describe('Timeline on a narrow screen', () => {
  it('wraps long titles, links and hashes instead of overflowing', async () => {
    await page.viewport(320, 640);
    root = createRoot(document.body.appendChild(document.createElement('div')));
    root.render(
      <Timeline aria-label="History">
        <TimelineItem
          title="Preview deployed for feature/a_very_long_branch_name_without_spaces"
          time="Nov 14, 12:04"
        >
          sha256:4f2a9c1e8b7d6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f
        </TimelineItem>
      </Timeline>,
    );
    const list = page.getByRole('list', { name: 'History' });
    await expect.element(list).toBeInTheDocument();
    const el = list.element();
    expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  });
});
