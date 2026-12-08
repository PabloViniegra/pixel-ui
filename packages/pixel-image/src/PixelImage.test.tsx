import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ditherPixels, PixelImage } from './PixelImage.js';

describe('PixelImage', () => {
  it('keeps the real image accessible and settles on loaded without a canvas', () => {
    // jsdom has no 2D canvas, the same path as an engine that cannot draw.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const onLoad = vi.fn();
    const { container } = render(
      <PixelImage
        src="/hero.png"
        alt="Dashboard preview"
        width={1200}
        height={630}
        onLoad={onLoad}
      />,
    );
    const img = screen.getByRole('img', { name: 'Dashboard preview' });
    const box = container.firstElementChild as HTMLElement;
    expect(box).toHaveAttribute('data-state', 'loading');
    expect(box.style.aspectRatio).toBe('1200 / 630');

    fireEvent.load(img);
    expect(onLoad).toHaveBeenCalledOnce();
    expect(box).toHaveAttribute('data-state', 'loaded');
  });

  it('reports errors', () => {
    const { container } = render(<PixelImage src="/missing.png" alt="" />);
    fireEvent.error(container.querySelector('img') as HTMLImageElement);
    expect(container.firstElementChild).toHaveAttribute('data-state', 'error');
  });

  it('settles on error when the image failed before hydration attached onError', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(0);
    const { container } = render(<PixelImage src="/missing.png" alt="Chart" />);
    expect(container.firstElementChild).toHaveAttribute('data-state', 'error');
    expect(screen.getByRole('img', { name: 'Chart' })).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it('falls back to the plain image when the dither cannot draw', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const { container } = render(<PixelImage src="/hero.png" alt="Hero" dither="accent" />);
    const box = container.firstElementChild as HTMLElement;
    expect(box).toHaveAttribute('data-dither', 'accent');
    fireEvent.load(screen.getByRole('img', { name: 'Hero' }));
    expect(box).toHaveAttribute('data-state', 'loaded');
    vi.restoreAllMocks();
  });
});

describe('ditherPixels', () => {
  const grey = (value: number, count: number) =>
    new Uint8ClampedArray(Array.from({ length: count }, () => [value, value, value, 255]).flat());
  const ink = [10, 10, 10] as const;
  const paper = [255, 255, 255] as const;
  const lightShare = (pixels: Uint8ClampedArray) =>
    pixels.filter((_, i) => i % 4 === 0 && pixels[i] === 255).length / (pixels.length / 4);

  it('lights a share of dots that follows the brightness', () => {
    const dark = grey(32, 16);
    const mid = grey(128, 16);
    ditherPixels(dark, 4, ink, paper);
    ditherPixels(mid, 4, ink, paper);
    expect(lightShare(dark)).toBe(2 / 16);
    expect(lightShare(mid)).toBe(8 / 16);
  });

  it('keeps bright areas light when the ink is the lighter colour', () => {
    const white = grey(255, 16);
    ditherPixels(white, 4, [237, 237, 237], [0, 0, 0]);
    expect([...white.slice(0, 4)]).toEqual([237, 237, 237, 255]);
  });
});
