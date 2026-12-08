import { cx } from '@pablo-v/core';
import { pixelPath } from '@pablo-v/pixel-icons';
import { type ComponentPropsWithRef, useMemo } from 'react';
import { encodeQR, type QRErrorLevel } from './encode.js';

export interface PixelQRProps extends Omit<ComponentPropsWithRef<'svg'>, 'children'> {
  /** Text or URL to encode, e.g. an `otpauth://` URI. */
  value: string;
  /** Accessible name, e.g. "QR code to add Acme to your authenticator app". */
  label: string;
  /** Error correction: L 7%, M 15%, Q 25%, H 30% of the code can be damaged. @default 'M' */
  level?: QRErrorLevel;
  /** Rendered size in px. @default 160 */
  size?: number;
  /** Quiet zone around the code, in modules. Scanners need at least 4 on busy backgrounds. @default 4 */
  margin?: number;
}

/** QR code rendered as one crisp SVG path. Encodes in the browser, with no dependencies. */
export function PixelQR({
  value,
  label,
  level = 'M',
  size = 160,
  margin = 4,
  className,
  ...rest
}: PixelQRProps) {
  const { d, count } = useMemo(() => {
    const modules = encodeQR(value, level);
    return {
      d: pixelPath(modules.map((row) => row.map((dark) => (dark ? '#' : '.')).join(''))),
      count: modules.length,
    };
  }, [value, level]);
  const box = count + margin * 2;
  return (
    <svg
      viewBox={`${-margin} ${-margin} ${box} ${box}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
      className={cx('pxl-qr', className)}
      {...rest}
    >
      <path d={d} className="pxl-qr__modules" />
    </svg>
  );
}
