import { cloneElement, isValidElement, type ReactElement, type Ref, use } from 'react';
import { cx } from './cx.js';
import { mergeRefs } from './merge-refs.js';

type AnyProps = Record<string, unknown>;

const REACT_LAZY_TYPE = Symbol.for('react.lazy');

interface LazyElement {
  $$typeof: symbol;
  _payload: PromiseLike<ReactElement>;
}

function isLazyElement(value: unknown): value is LazyElement {
  if (typeof value !== 'object' || value === null) return false;
  const lazy = value as Partial<LazyElement>;
  return (
    lazy.$$typeof === REACT_LAZY_TYPE &&
    typeof lazy._payload === 'object' &&
    lazy._payload !== null &&
    'then' in lazy._payload
  );
}

/**
 * Elements passed as props from a Server Component reach the client as lazy
 * references without `props`, so they can be neither read nor cloned until
 * resolved. Call it during render: it suspends while the reference loads.
 */
export function resolveElement<T extends ReactElement>(element: T): T {
  return isLazyElement(element) ? (use(element._payload) as T) : element;
}

/**
 * Clones a trigger element, chaining event handlers (the element's own runs
 * first and can `preventDefault()` to skip ours), merging refs and classes.
 */
export function cloneTrigger(trigger: ReactElement, props: AnyProps): ReactElement {
  const element = resolveElement(trigger);
  if (!isValidElement<AnyProps>(element)) return element;
  const own = element.props;
  const merged: AnyProps = { ...props };
  for (const key of Object.keys(props)) {
    const ours = props[key];
    const theirs = own[key];
    if (/^on[A-Z]/.test(key) && typeof ours === 'function' && typeof theirs === 'function') {
      merged[key] = (event: { defaultPrevented?: boolean }) => {
        theirs(event);
        if (!event?.defaultPrevented) ours(event);
      };
    }
  }
  if (props.ref) merged.ref = mergeRefs(own.ref as Ref<unknown>, props.ref as Ref<unknown>);
  if (props.className || own.className)
    merged.className = cx(own.className as string, props.className as string);
  return cloneElement(element, merged);
}
