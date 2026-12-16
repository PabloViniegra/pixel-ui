'use client';

import { cx } from '@pablo-v/core';
import { type ComponentPropsWithRef, useSyncExternalStore } from 'react';

export type KbdPlatform = 'apple' | 'windows' | 'linux';

export interface KbdProps extends ComponentPropsWithRef<'kbd'> {
  /**
   * Renders a combination, one key cap per entry, e.g. `['Mod', 'K']`. `Mod`, `Ctrl`, `Alt`,
   * `Shift` and `Meta` show the viewer's platform key: `Mod` is ⌘ on Apple and Ctrl elsewhere.
   */
  keys?: readonly string[];
  /** @default 'md' */
  size?: 'sm' | 'md';
}

type Key = { label: string; name?: string };

const KEYS: Record<string, Record<KbdPlatform, Key>> = {
  Mod: {
    apple: { label: '⌘', name: 'Command' },
    windows: { label: 'Ctrl' },
    linux: { label: 'Ctrl' },
  },
  Ctrl: {
    apple: { label: '⌃', name: 'Control' },
    windows: { label: 'Ctrl' },
    linux: { label: 'Ctrl' },
  },
  Alt: {
    apple: { label: '⌥', name: 'Option' },
    windows: { label: 'Alt' },
    linux: { label: 'Alt' },
  },
  Shift: {
    apple: { label: '⇧', name: 'Shift' },
    windows: { label: 'Shift' },
    linux: { label: 'Shift' },
  },
  Meta: {
    apple: { label: '⌘', name: 'Command' },
    windows: { label: 'Win' },
    linux: { label: 'Super' },
  },
};

// Symbols screen readers read poorly or not at all, whether passed literally or mapped above.
const SYMBOL_NAMES: Record<string, string> = {
  '⌘': 'Command',
  '⌥': 'Option',
  '⇧': 'Shift',
  '⌃': 'Control',
  '↵': 'Enter',
  '⏎': 'Enter',
  '⌫': 'Delete',
  '⌦': 'Forward Delete',
  '⎋': 'Escape',
  '⇥': 'Tab',
  '↑': 'Up',
  '↓': 'Down',
  '←': 'Left',
  '→': 'Right',
};

function detectPlatform(): KbdPlatform {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform || nav.platform || nav.userAgent;
  if (/mac|iphone|ipad|ipod/i.test(platform)) return 'apple';
  if (/win/i.test(platform)) return 'windows';
  return 'linux';
}

const subscribe = () => () => {};

/** Platform of the viewer; `windows` while server rendering, as it shares `Ctrl` with Linux. */
export function useKbdPlatform(): KbdPlatform {
  return useSyncExternalStore(subscribe, detectPlatform, () => 'windows');
}

function resolve(key: string, platform: KbdPlatform): Key {
  const mapped = KEYS[key]?.[platform] ?? { label: key };
  return { label: mapped.label, name: mapped.name ?? SYMBOL_NAMES[mapped.label] };
}

/** Keyboard key or shortcut. */
export function Kbd({ keys, size = 'md', className, children, ...rest }: KbdProps) {
  const platform = useKbdPlatform();
  if (keys) {
    return (
      <kbd className={cx('pxl-kbd-group', className)} data-size={size} {...rest}>
        {keys.map((key, i) => {
          const { label, name } = resolve(key, platform);
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: keys may repeat; order is the identity
            <kbd key={i} className="pxl-kbd">
              {name ? (
                <>
                  <span aria-hidden="true">{label}</span>
                  <span className="pxl-visually-hidden">{name}</span>
                </>
              ) : (
                label
              )}
            </kbd>
          );
        })}
      </kbd>
    );
  }
  return (
    <kbd className={cx('pxl-kbd', className)} data-size={size} {...rest}>
      {children}
    </kbd>
  );
}
