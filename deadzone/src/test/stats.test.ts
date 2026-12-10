import { describe, expect, it } from 'vitest';
import { computeSignalStats } from '../utils/stats';
import type { SignalFeature } from '../types';

const makeFeature = (
  quality: 'DEAD_ZONE' | 'SPOTTY' | 'FAST',
  isOfflinePending = false
): SignalFeature => ({
  type: 'Feature',
  properties: {
    mag: 0.5,
    quality,
    connectionType: 'CELLULAR',
    timestamp: Date.now(),
    isOfflinePending,
  },
  geometry: {
    type: 'Point',
    coordinates: [139.6503, 35.6762],
  },
});

describe('computeSignalStats', () => {
  it('returns zeroed stats for an empty feature list', () => {
    expect(computeSignalStats([])).toEqual({
      total: 0,
      deadZones: 0,
      spotty: 0,
      fast: 0,
      pendingOffline: 0,
      deadZonePercent: 0,
    });
  });

  it('aggregates counts, pending offline items, and dead-zone percentage', () => {
    const features: SignalFeature[] = [
      makeFeature('DEAD_ZONE', true),
      makeFeature('DEAD_ZONE', false),
      makeFeature('SPOTTY', false),
      makeFeature('FAST', true),
    ];

    expect(computeSignalStats(features)).toEqual({
      total: 4,
      deadZones: 2,
      spotty: 1,
      fast: 1,
      pendingOffline: 2,
      deadZonePercent: 50,
    });
  });
});
