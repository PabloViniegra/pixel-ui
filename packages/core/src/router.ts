'use client';

import {
  createContext,
  createElement,
  type MouseEvent,
  type MouseEventHandler,
  type ReactNode,
  use,
} from 'react';

const RouterContext = createContext<((href: string) => void) | null>(null);

export interface RouterProviderProps {
  /** Client-side navigation, e.g. `router.push` from Next.js or `useNavigate()` from React Router. */
  navigate: (href: string) => void;
  children?: ReactNode;
}

/**
 * Routes plain clicks on every PixelUI link through your router instead of a full page load.
 * The links stay real `<a href>`, so they work before hydration and open in a new tab as usual.
 */
export function RouterProvider({ navigate, children }: RouterProviderProps) {
  return createElement(RouterContext, { value: navigate }, children);
}

/** Click handler for an `<a>` that runs `onClick`, then hands same-origin plain clicks to the router. */
export function useLinkClick<T extends HTMLAnchorElement>(
  onClick?: MouseEventHandler<T>,
): MouseEventHandler<T> {
  const navigate = use(RouterContext);
  return (event: MouseEvent<T>) => {
    onClick?.(event);
    const a = event.currentTarget;
    const href = a.getAttribute('href');
    if (
      !navigate ||
      href == null ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      (a.target && a.target !== '_self') ||
      a.hasAttribute('download') ||
      a.origin !== window.location.origin
    )
      return;
    event.preventDefault();
    navigate(href);
  };
}
