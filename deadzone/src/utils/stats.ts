import type { SignalFeature } from '../types';

export interface SignalStats {
  total: number;
  deadZones: number;
  spotty: number;
  fast: number;
  pendingOffline: number;
  deadZonePercent: number;
}

export function computeSignalStats(features: SignalFeature[]): SignalStats {
  let deadZones = 0;
  let spotty = 0;
  let fast = 0;
  let pendingOffline = 0;

  for (const feature of features) {
    const { quality, isOfflinePending } = feature.properties;
    if (quality === 'DEAD_ZONE') deadZones += 1;
    else if (quality === 'SPOTTY') spotty += 1;
    else if (quality === 'FAST') fast += 1;

    if (isOfflinePending) {
      pendingOffline += 1;
    }
  }

  const total = features.length;
  const deadZonePercent = total > 0 ? Math.round((deadZones / total) * 100) : 0;

  return {
    total,
    deadZones,
    spotty,
    fast,
    pendingOffline,
    deadZonePercent,
  };
}
