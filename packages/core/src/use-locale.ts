import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * The server cannot know the viewer's default locale, so markup rendered before
 * hydration uses a fixed one and switches to the browser's afterwards.
 */
export function useLocale(locale: string | undefined): string {
  const fallback = useSyncExternalStore(
    subscribe,
    () => navigator.language,
    () => 'en-US',
  );
  return locale ?? fallback;
}
