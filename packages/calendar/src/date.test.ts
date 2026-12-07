import { afterEach, describe, expect, it, vi } from 'vitest';
import { weekStartOf } from './date.js';

const expected: Record<string, number> = {
  'en-US': 0,
  'pt-BR': 0,
  'es-ES': 1,
  'en-GB': 1,
  'ar-EG': 6,
  'en-US-u-fw-mon': 1,
};

describe('weekStartOf', () => {
  afterEach(() => vi.restoreAllMocks());

  it('agrees with the engine when the engine has no week info', () => {
    const locales = Object.keys(expected);
    const engine = locales.map(weekStartOf);
    const proto = Intl.Locale.prototype as unknown as {
      getWeekInfo: () => unknown;
      readonly weekInfo: unknown;
    };
    if ('getWeekInfo' in proto) vi.spyOn(proto, 'getWeekInfo').mockReturnValue(undefined);
    if ('weekInfo' in proto) vi.spyOn(proto, 'weekInfo', 'get').mockReturnValue(undefined);
    const table = locales.map(weekStartOf);
    expect(table).toEqual(Object.values(expected));
    expect(table).toEqual(engine);
  });

  it('falls back to Monday for an invalid locale', () => {
    expect(weekStartOf('not a locale')).toBe(1);
  });
});
