import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Kbd } from './Kbd.js';

const caps = (container: HTMLElement) =>
  Array.from(container.firstElementChild?.querySelectorAll('kbd') ?? []);
const shown = (container: HTMLElement) =>
  caps(container).map((k) => k.querySelector('[aria-hidden]')?.textContent ?? k.textContent);
const spoken = (container: HTMLElement) =>
  caps(container).map((k) => k.querySelector('.pxl-visually-hidden')?.textContent ?? k.textContent);

describe('Kbd', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('nests one key cap per key inside a combination', () => {
    const { container } = render(<Kbd keys={['⌘', 'Shift', 'P']} />);
    expect(container.firstElementChild?.tagName).toBe('KBD');
    expect(caps(container)).toHaveLength(3);
  });

  it('names symbol keys for screen readers', () => {
    const { container } = render(<Kbd keys={['⌘', '⌫']} />);
    expect(shown(container)).toEqual(['⌘', '⌫']);
    expect(spoken(container)).toEqual(['Command', 'Delete']);
  });

  it.each([
    ['MacIntel', ['⌘', '⌥', '⇧', 'K'], ['Command', 'Option', 'Shift', 'K']],
    ['Win32', ['Ctrl', 'Alt', 'Shift', 'K'], ['Ctrl', 'Alt', 'Shift', 'K']],
    ['Linux x86_64', ['Ctrl', 'Alt', 'Shift', 'K'], ['Ctrl', 'Alt', 'Shift', 'K']],
  ])('shows the %s modifiers', (platform, labels, names) => {
    vi.stubGlobal('navigator', { ...navigator, platform, userAgentData: undefined });
    const { container } = render(<Kbd keys={['Mod', 'Alt', 'Shift', 'K']} />);
    expect(shown(container)).toEqual(labels);
    expect(spoken(container)).toEqual(names);
  });

  it('shows the platform key for Meta', () => {
    vi.stubGlobal('navigator', {
      ...navigator,
      platform: 'Linux x86_64',
      userAgentData: undefined,
    });
    const { container } = render(<Kbd keys={['Meta']} />);
    expect(shown(container)).toEqual(['Super']);
  });

  it('renders a single key cap from children', () => {
    const { container } = render(<Kbd size="sm">Esc</Kbd>);
    const key = container.firstElementChild;
    expect(key).toHaveTextContent('Esc');
    expect(key).toHaveAttribute('data-size', 'sm');
    expect(key?.querySelector('kbd')).toBeNull();
  });
});
