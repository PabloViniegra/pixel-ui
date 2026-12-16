import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Switch } from './Switch.js';
import './switch.css';

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  document.body.replaceChildren();
});

describe('Switch in right-to-left', () => {
  it('starts at the right edge and slides left when turned on', async () => {
    root = createRoot(document.body.appendChild(document.createElement('div')));
    root.render(
      <div dir="rtl">
        <Switch aria-label="Wi-Fi" />
      </div>,
    );
    const control = page.getByRole('switch', { name: 'Wi-Fi' });
    await expect.element(control).toBeInTheDocument();
    const track = control.element().getBoundingClientRect();
    const thumb = () =>
      (
        control.element().querySelector('.pxl-switch__thumb') as HTMLElement
      ).getBoundingClientRect();
    expect(track.right - thumb().right).toBeLessThan(track.width / 4);
    await userEvent.click(control);
    await expect.poll(() => thumb().left - track.left).toBeLessThan(track.width / 4);
  });
});

it('honours cancellation and resets with the associated form', async () => {
  const onCheckedChange = vi.fn();
  let cancel = true;
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(
    <>
      <form
        aria-label="Settings"
        id="settings"
        onReset={(event) => {
          if (cancel) event.preventDefault();
        }}
      >
        <button type="reset">Reset</button>
      </form>
      <Switch
        aria-label="Updates"
        form="settings"
        name="updates"
        onCheckedChange={onCheckedChange}
      />
    </>,
  );
  const control = page.getByRole('switch');
  const reset = page.getByRole('button', { name: 'Reset' });
  await userEvent.click(control);
  await userEvent.click(reset);
  await expect.element(control).toHaveAttribute('aria-checked', 'true');
  const form = page.getByRole('form').element() as HTMLFormElement;
  expect(new FormData(form).get('updates')).toBe('on');

  cancel = false;
  await userEvent.click(reset);
  await expect.element(control).toHaveAttribute('aria-checked', 'false');
  expect(new FormData(form).has('updates')).toBe(false);
  expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
});
