import { render, screen } from '@testing-library/react';
import jsQR from 'jsqr';
import { describe, expect, it } from 'vitest';
import { encodeQR, type QRErrorLevel } from './encode.js';
import { PixelQR } from './PixelQR.js';

function decode(modules: boolean[][]): string | undefined {
  const scale = 4;
  const quiet = 4;
  const side = (modules.length + quiet * 2) * scale;
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255);
  modules.forEach((row, y) => {
    row.forEach((dark, x) => {
      if (!dark) return;
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const i = (((y + quiet) * scale + dy) * side + (x + quiet) * scale + dx) * 4;
          pixels.fill(0, i, i + 3);
        }
      }
    });
  });
  return jsQR(pixels, side, side)?.data;
}

describe('encodeQR', () => {
  it.each<[string, QRErrorLevel, number]>([
    ['hi', 'M', 21],
    ['otpauth://totp/Acme:ada@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Acme', 'M', 37],
    ['https://example.com/ñandú/✓', 'H', 33],
    ['x'.repeat(300), 'L', 61],
    ['y'.repeat(1200), 'Q', 153],
  ])('round-trips %#', (value, level, size) => {
    const modules = encodeQR(value, level);
    expect(modules).toHaveLength(size);
    expect(decode(modules)).toBe(value);
  });

  const capacities: [QRErrorLevel, number][] = [
    ['L', 2953],
    ['M', 2331],
    ['Q', 1663],
    ['H', 1273],
  ];
  it.each(
    capacities.flatMap(([level, capacity]) =>
      [1, 40, 120, 400, 900, capacity].map((length) => ({ level, length })),
    ),
  )('round-trips $length bytes at level $level', ({ level, length }) => {
    const value = 'pixel-ui '.repeat(400).slice(0, length);
    expect(decode(encodeQR(value, level))).toBe(value);
  });

  it('writes both copies of the version information from version 7', () => {
    const modules = encodeQR('v'.repeat(120), 'M');
    expect(modules).toHaveLength(45);
    const size = modules.length;
    let bottomLeft = 0;
    let topRight = 0;
    for (let i = 0; i < 18; i++) {
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      bottomLeft |= Number(modules[a]?.[b]) << i;
      topRight |= Number(modules[b]?.[a]) << i;
    }
    expect(bottomLeft).toBe(0x07c94);
    expect(topRight).toBe(0x07c94);
  });

  it('rejects data beyond version 40', () => {
    expect(() => encodeQR('z'.repeat(2954), 'L')).toThrow(RangeError);
  });
});

describe('PixelQR', () => {
  it('renders an image with a quiet zone around the modules', () => {
    render(<PixelQR value="hi" label="Sign-in QR code" size={120} />);
    const svg = screen.getByRole('img', { name: 'Sign-in QR code' });
    expect(svg).toHaveAttribute('viewBox', '-4 -4 29 29');
    expect(svg).toHaveAttribute('width', '120');
  });
});
