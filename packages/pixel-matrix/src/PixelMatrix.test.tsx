import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PixelMatrix } from './PixelMatrix.js';

const lit = (container: HTMLElement) =>
  [...container.querySelectorAll('.pxl-matrix__cell')].map((cell) =>
    cell.hasAttribute('data-lit') ? '#' : '.',
  );

afterEach(() => vi.useRealTimers());

describe('PixelMatrix', () => {
  it('draws a trimmed template-literal pattern on a grid as wide as its longest row', () => {
    const { container } = render(
      <PixelMatrix
        pattern={`
          .#.
          ###
          #
        `}
      />,
    );
    expect(lit(container).join('')).toBe('.#.###' + '#..');
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('maps digits to brightness levels', () => {
    const { container } = render(<PixelMatrix pattern={['09#']} label="Levels" />);
    const cells = container.querySelectorAll<HTMLElement>('.pxl-matrix__cell');
    expect(cells[0]).not.toHaveAttribute('data-lit');
    expect(cells[1]?.style.getPropertyValue('--_level')).toBe('1');
    expect(screen.getByRole('img', { name: 'Levels' })).toBeInTheDocument();
  });

  it('plays frames in turn and stops on the last one without loop', () => {
    vi.useFakeTimers();
    const { container } = render(
      <PixelMatrix frames={[['#.'], ['.#'], ['##']]} interval={100} loop={false} />,
    );
    expect(lit(container).join('')).toBe('#.');
    act(() => vi.advanceTimersByTime(100));
    expect(lit(container).join('')).toBe('.#');
    act(() => vi.advanceTimersByTime(500));
    expect(lit(container).join('')).toBe('##');
  });

  it('restarts when the frames change but not on a re-render with the same frames', () => {
    vi.useFakeTimers();
    const { container, rerender } = render(
      <PixelMatrix frames={[['#.'], ['.#']]} interval={100} loop={false} />,
    );
    act(() => vi.advanceTimersByTime(100));
    rerender(<PixelMatrix frames={[['#.'], ['.#']]} interval={100} loop={false} />);
    expect(lit(container).join('')).toBe('.#');
    rerender(<PixelMatrix frames={[['##'], ['..']]} interval={100} loop={false} />);
    expect(lit(container).join('')).toBe('##');
    act(() => vi.advanceTimersByTime(100));
    expect(lit(container).join('')).toBe('..');
  });

  it('holds the first frame with reduced motion', () => {
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduce'),
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const { container } = render(<PixelMatrix frames={[['#.'], ['.#']]} />);
    act(() => vi.advanceTimersByTime(120));
    expect(lit(container).join('')).toBe('#.');
    vi.unstubAllGlobals();
  });
});
