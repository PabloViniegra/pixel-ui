'use client';

import { type ComponentPropsWithoutRef, useEffect, useRef, useState } from 'react';

/** Wrapper that becomes a named, focusable region only while its table overflows, so keyboard users can scroll it. */
export function TableScroll(props: ComponentPropsWithoutRef<'div'>) {
  const ref = useRef<HTMLDivElement>(null);
  const [region, setRegion] = useState<{ label: string | undefined } | null>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const overflows = box.scrollWidth > box.clientWidth || box.scrollHeight > box.clientHeight;
      if (!overflows) return setRegion(null);
      const table = box.querySelector('table');
      const label =
        table?.getAttribute('aria-label') ??
        table?.querySelector('caption')?.textContent?.trim() ??
        undefined;
      setRegion((prev) => (prev && prev.label === label ? prev : { label }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    if (box.firstElementChild) observer.observe(box.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      tabIndex={region ? 0 : undefined}
      role={region?.label ? 'region' : undefined}
      aria-label={region?.label}
      {...props}
    />
  );
}
