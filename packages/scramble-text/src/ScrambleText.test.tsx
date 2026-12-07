import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ScrambleText } from './ScrambleText.js';

describe('ScrambleText', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'performance'] }));
  afterEach(() => vi.useRealTimers());

  it('always exposes the final text to assistive tech', () => {
    render(<ScrambleText text="HELLO" />);
    expect(screen.getByText('HELLO', { selector: '.pxl-visually-hidden' })).toBeInTheDocument();
  });

  it('resolves to the final text and calls onComplete', () => {
    const onComplete = vi.fn();
    const { container } = render(
      <ScrambleText text="PIXEL" duration={300} onComplete={onComplete} />,
    );
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(container.querySelector('.pxl-scramble__output')).toHaveTextContent('PIXEL');
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it('can replay on hover after the text changes mid-run', () => {
    const { container, rerender } = render(<ScrambleText text="HELLO" trigger="hover" />);
    const root = container.firstElementChild as HTMLElement;
    fireEvent.mouseEnter(root);
    expect(root).toHaveAttribute('data-running');

    rerender(<ScrambleText text="WORLD" trigger="hover" />);
    expect(root).not.toHaveAttribute('data-running');
    expect(container.querySelector('.pxl-scramble__output')).toHaveTextContent('WORLD');

    fireEvent.mouseEnter(root);
    expect(root).toHaveAttribute('data-running');
  });

  it('never splits characters outside the basic plane while scrambling', () => {
    const { container } = render(<ScrambleText text="a😀" duration={300} characters="#" />);
    act(() => {
      vi.advanceTimersByTime(50);
    });
    const output = container.querySelector('.pxl-scramble__output')?.textContent ?? '';
    expect(output).not.toMatch(
      /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/,
    );
  });
});
