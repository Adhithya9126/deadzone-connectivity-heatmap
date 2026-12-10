import { describe, expect, it } from 'vitest';
import { DEFAULT_SIGNAL_FILTER, hasActiveSignalFilters } from '../utils/filters';

describe('hasActiveSignalFilters', () => {
  it('returns false for default filter state', () => {
    expect(hasActiveSignalFilters(DEFAULT_SIGNAL_FILTER)).toBe(false);
    expect(
      hasActiveSignalFilters({ quality: 'ALL', connectionType: 'ALL', carrierQuery: '   ' })
    ).toBe(false);
  });

  it('returns true when any filter criterion is set', () => {
    expect(hasActiveSignalFilters({ ...DEFAULT_SIGNAL_FILTER, quality: 'DEAD_ZONE' })).toBe(true);
    expect(hasActiveSignalFilters({ ...DEFAULT_SIGNAL_FILTER, connectionType: 'WIFI' })).toBe(true);
    expect(hasActiveSignalFilters({ ...DEFAULT_SIGNAL_FILTER, timeRange: '24H' })).toBe(true);
    expect(hasActiveSignalFilters({ ...DEFAULT_SIGNAL_FILTER, carrierQuery: 'Jio' })).toBe(true);
  });
});
