import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { Carousel } from './Carousel.js';
import './carousel.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

function mount(dir: 'ltr' | 'rtl', onValueChange = vi.fn()) {
  const host = document.body.appendChild(document.createElement('div'));
  host.dir = dir;
  host.style.width = '300px';
  root = createRoot(host);
  root.render(
    <Carousel aria-label="Destinations" defaultValue={1} onValueChange={onValueChange}>
      <p style={{ height: 120 }}>Mountains</p>
      <p style={{ height: 120 }}>Coast</p>
      <p style={{ height: 120 }}>Forest</p>
    </Carousel>,
  );
  return onValueChange;
}

const visible = (name: string) => {
  const slide = page.getByText(name).element().parentElement as HTMLElement;
  const track = slide.parentElement as HTMLElement;
  return Math.abs(slide.getBoundingClientRect().left - track.getBoundingClientRect().left) < 1;
};

describe.each(['ltr', 'rtl'] as const)('Carousel layout (%s)', (dir) => {
  it('starts on the default slide and scrolls to the one chosen', async () => {
    mount(dir);
    await expect.element(page.getByRole('button', { name: 'Next slide' })).toBeVisible();
    await expect.poll(() => visible('Coast')).toBe(true);

    await page.getByRole('button', { name: 'Next slide' }).click();
    await expect.poll(() => visible('Forest')).toBe(true);
  });

  it('adopts the slide a swipe or keyboard scroll lands on', async () => {
    const onValueChange = mount(dir);
    await expect.poll(() => visible('Coast')).toBe(true);
    const track = page.getByText('Coast').element().parentElement?.parentElement as HTMLElement;
    track.scrollBy({ left: dir === 'rtl' ? 300 : -300, behavior: 'instant' });
    await expect.poll(() => onValueChange.mock.lastCall).toEqual([0]);
    await expect
      .element(page.getByRole('button', { name: '1 of 3' }))
      .toHaveAttribute('aria-current', 'true');
  });
});

it('returns to the controlled slide if its parent declines a native scroll', async () => {
  const onValueChange = vi.fn();
  const host = document.body.appendChild(document.createElement('div'));
  host.style.width = '300px';
  root = createRoot(host);
  root.render(
    <Carousel aria-label="Destinations" value={0} onValueChange={onValueChange}>
      <p>Mountains</p>
      <p>Coast</p>
    </Carousel>,
  );
  await expect.poll(() => visible('Mountains')).toBe(true);
  const track = host.querySelector<HTMLElement>('.pxl-carousel__track');
  track?.scrollTo({ left: 300, behavior: 'instant' });
  await expect.poll(() => onValueChange.mock.lastCall).toEqual([1]);
  await expect.poll(() => visible('Mountains')).toBe(true);
  await expect
    .element(page.getByRole('button', { name: '1 of 2' }))
    .toHaveAttribute('aria-current', 'true');
});
