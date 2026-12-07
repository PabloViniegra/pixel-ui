export type Orientation = 'horizontal' | 'vertical';

/**
 * Index to move to for an arrow / Home / End key in a composite widget,
 * skipping disabled items and wrapping around. `null` when the key is not a
 * navigation key for this orientation.
 */
export function nextIndex(
  key: string,
  current: number,
  disabled: readonly boolean[],
  orientation: Orientation = 'vertical',
  rtl = false,
): number | null {
  const count = disabled.length;
  if (count === 0) return null;
  const flip = orientation === 'horizontal' && rtl;
  const prev = orientation === 'vertical' ? 'ArrowUp' : flip ? 'ArrowRight' : 'ArrowLeft';
  const next = orientation === 'vertical' ? 'ArrowDown' : flip ? 'ArrowLeft' : 'ArrowRight';
  let step: number;
  let start: number;
  if (key === next) [step, start] = [1, current];
  else if (key === prev) [step, start] = [-1, Math.max(current, 0)];
  else if (key === 'Home') [step, start] = [1, -1];
  else if (key === 'End') [step, start] = [-1, count];
  else return null;
  for (let i = 1; i <= count; i++) {
    const idx = (((start + step * i) % count) + count) % count;
    if (!disabled[idx]) return idx;
  }
  return null;
}

export function isRtl(element: Element): boolean {
  return getComputedStyle(element).direction === 'rtl';
}
