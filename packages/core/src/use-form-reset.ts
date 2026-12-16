import { useCallback, useRef } from 'react';

/**
 * Ref for any element inside a custom control; `onReset` runs when its form is reset.
 * Native inputs reset themselves, but state kept in React (and the hidden inputs it
 * renders) does not.
 */
export function useFormReset(onReset: () => void) {
  const latest = useRef(onReset);
  latest.current = onReset;
  const attached = useRef<Element | null>(null);
  return useCallback((node: Element | null) => {
    attached.current = node;
    if (!node) return;
    const root = node.getRootNode();
    const handle = (event: Event) => {
      const form = 'form' in node ? node.form : node.closest('form');
      if (event.target !== form) return;
      // Wait for reset handlers and the browser's default action to finish.
      setTimeout(() => {
        if (attached.current === node && !event.defaultPrevented) latest.current();
      }, 0);
    };
    root.addEventListener('reset', handle, true);
    return () => {
      attached.current = null;
      root.removeEventListener('reset', handle, true);
    };
  }, []);
}
