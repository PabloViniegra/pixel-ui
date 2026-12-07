import { useSyncExternalStore } from 'react';
import { startOfDay } from './date.js';

const subscribe = () => () => {};

/** Today at local midnight, or `null` on the server and while hydrating, where the day may differ. */
export function useToday(): Date | null {
  const time = useSyncExternalStore(
    subscribe,
    () => startOfDay(new Date()).getTime(),
    () => null,
  );
  return time == null ? null : new Date(time);
}
