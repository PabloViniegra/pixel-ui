'use client';

import { cx, useMergedRefs, usePrefersReducedMotion } from '@pablo-v/core';
import {
  type ComponentPropsWithRef,
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

export interface PixelImageProps extends Omit<ComponentPropsWithRef<'img'>, 'src' | 'alt'> {
  /** Image URL, shown as a coarse mosaic until it loads. */
  src: string;
  /** Required: describe the image, or pass `""` if it is decorative. */
  alt: string;
  /** Block sizes in px, coarse to fine, shown before the real image. @default [32, 16, 8, 4] */
  steps?: readonly number[];
  /** Time each mosaic step stays on screen, in ms. @default 110 */
  stepDuration?: number;
  /**
   * Shows the loaded image as a two-colour ordered dither on the theme background: `mono` in the
   * text colour, `accent` in `--pxl-accent`. Colours are read when the image settles.
   */
  dither?: 'mono' | 'accent';
  /** Side of one dither dot in px. @default 2 */
  ditherSize?: number;
}

type State = 'loading' | 'resolving' | 'loaded' | 'dithered' | 'error';

type Rgb = readonly [number, number, number];

const BAYER_4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const luminance = ([r, g, b]: Rgb) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

/**
 * Rewrites RGBA pixels in place as a 4×4 Bayer dither of two colours. Bright pixels take the
 * lighter colour, so the picture stays a positive in both themes.
 */
export function ditherPixels(pixels: Uint8ClampedArray, width: number, ink: Rgb, paper: Rgb) {
  const [light, dark] = luminance(ink) > luminance(paper) ? [ink, paper] : [paper, ink];
  for (let i = 0; i < pixels.length; i += 4) {
    const x = (i / 4) % width;
    const y = Math.floor(i / 4 / width);
    const value = luminance([pixels[i] ?? 0, pixels[i + 1] ?? 0, pixels[i + 2] ?? 0]);
    const threshold = ((BAYER_4[(y % 4) * 4 + (x % 4)] ?? 0) + 0.5) / 16;
    pixels.set(value > threshold ? light : dark, i);
    pixels[i + 3] = 255;
  }
}

/** Resolves any CSS colour, including `oklch()` and `color-mix()`, to RGB through a 1px canvas. */
function toRgb(ctx: CanvasRenderingContext2D, color: string): Rgb {
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = ctx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

/** Draws `img` into `canvas` as a mosaic of `block`-px squares, cropped like object-fit: cover. */
function drawMosaic(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  block: number,
  dither = false,
): boolean {
  const { width, height } = canvas.getBoundingClientRect();
  const ctx = canvas.getContext('2d');
  if (!ctx || !width || !height || !img.naturalWidth) return false;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  const cols = Math.max(1, Math.round(width / block));
  const rows = Math.max(1, Math.round(height / block));
  const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
  const sw = width / scale;
  const sh = height / scale;
  const sx = (img.naturalWidth - sw) / 2;
  const sy = (img.naturalHeight - sh) / 2;

  const small = document.createElement('canvas');
  small.width = cols;
  small.height = rows;
  const sctx = small.getContext('2d');
  if (!sctx) return false;
  sctx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
  if (dither) {
    // Reading pixels throws on a cross-origin image without CORS; fall back to the plain image.
    try {
      const { color, backgroundColor } = getComputedStyle(canvas);
      const pixels = sctx.getImageData(0, 0, cols, rows);
      ditherPixels(pixels.data, cols, toRgb(ctx, color), toRgb(ctx, backgroundColor));
      sctx.putImageData(pixels, 0, 0);
    } catch {
      return false;
    }
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, canvas.width, canvas.height);
  return true;
}

/**
 * Image that arrives as a coarse pixel mosaic and sharpens step by step to the
 * real resolution. With reduced motion it simply fades in.
 */
export function PixelImage({
  src,
  alt,
  steps = [32, 16, 8, 4],
  stepDuration = 110,
  dither,
  ditherSize = 2,
  width,
  height,
  className,
  style,
  onLoad,
  onError,
  ref,
  ...rest
}: PixelImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const mergedRef = useMergedRefs(imgRef, ref);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [state, setState] = useState<State>('loading');
  const reduced = usePrefersReducedMotion();

  const resolve = useCallback(() => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    clearTimeout(timer.current);
    if (!img || !canvas) return setState('loaded');
    const settle = () =>
      setState(dither && drawMosaic(canvas, img, ditherSize, true) ? 'dithered' : 'loaded');
    if (reduced) return settle();
    let i = 0;
    const next = () => {
      const block = steps[i];
      if (block == null || !drawMosaic(canvas, img, block)) return settle();
      setState('resolving');
      i++;
      timer.current = setTimeout(next, stepDuration);
    };
    next();
  }, [reduced, steps, stepDuration, dither, ditherSize]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: restart only when the source changes
  useEffect(() => {
    setState('loading');
    const img = imgRef.current;
    // Cached or failed images can settle before hydration attaches onLoad/onError.
    if (img?.complete) img.naturalWidth ? resolve() : setState('error');
    return () => clearTimeout(timer.current);
  }, [src]);

  return (
    <span
      className={cx('pxl-image', className)}
      data-state={state}
      data-dither={dither}
      style={
        {
          ...(width && height ? { aspectRatio: `${width} / ${height}` } : null),
          ...style,
        } as CSSProperties
      }
    >
      <img
        ref={mergedRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        className="pxl-image__img"
        onLoad={(event) => {
          onLoad?.(event);
          resolve();
        }}
        onError={(event) => {
          onError?.(event);
          setState('error');
        }}
        {...rest}
      />
      <canvas
        ref={canvasRef}
        className="pxl-image__mosaic"
        aria-hidden="true"
        onTransitionEnd={(event) => {
          // Frees the full-resolution backing store once the mosaic has faded out.
          if (state !== 'loaded') return;
          event.currentTarget.width = 0;
          event.currentTarget.height = 0;
        }}
      />
    </span>
  );
}
