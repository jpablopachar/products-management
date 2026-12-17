import { afterEach, describe, expect, it, vi } from 'vitest';
import { addOneYear, getToday } from './product-date.utils';

describe('product-date.utils', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe('getToday', () => {
    it('returns the current local date in YYYY-MM-DD format', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 0, 5, 12));

      expect(getToday()).toBe('2026-01-05');
    });
  });

  describe('addOneYear', () => {
    it('returns an empty string when no date is provided', () => {
      expect(addOneYear('')).toBe('');
    });

    it('adds one year to the provided date', () => {
      expect(addOneYear('2025-06-15')).toBe('2026-06-15');
    });

    it('clamps leap day to the last valid day of February', () => {
      expect(addOneYear('2024-02-29')).toBe('2025-02-28');
    });
  });
});
