import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../services/supabase', () => ({
  isSupabaseConfigured: false,
  supabase: {
    from: vi.fn(),
  },
}));

import {
  getOrCreateAnonymousUserId,
  isValidCoordinates,
  signalService,
} from '../services/signalService';

describe('isValidCoordinates', () => {
  it('accepts valid latitude and longitude pairs', () => {
    expect(isValidCoordinates(0, 0)).toBe(true);
    expect(isValidCoordinates(35.6762, 139.6503)).toBe(true);
    expect(isValidCoordinates(-90, 180)).toBe(true);
  });

  it('rejects out-of-range or non-finite coordinates', () => {
    expect(isValidCoordinates(91, 0)).toBe(false);
    expect(isValidCoordinates(0, -181)).toBe(false);
    expect(isValidCoordinates(Number.NaN, 10)).toBe(false);
  });
});

describe('signalService', () => {
  beforeEach(() => {
    localStorage.clear();
    signalService.resetRateLimit();
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
  });

  it('persists a stable anonymous user id in localStorage', () => {
    const first = getOrCreateAnonymousUserId();
    const second = getOrCreateAnonymousUserId();
    expect(first).toBeTruthy();
    expect(second).toBe(first);
  });

  it('queues reports locally when offline and displays them in fetchReports', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);

    const res = await signalService.submitReport({
      location: { lat: 12.9716, lng: 77.5946 },
      signal_quality: 'DEAD_ZONE',
      connection_type: 'CELLULAR',
      carrier_name: 'Jio',
      note: '  <b>Basement</b> dead spot  ',
      timestamp: Date.now(),
    });

    expect(res.status).toBe('queued');
    expect(signalService.getOfflineQueue()).toHaveLength(1);
    expect(signalService.getOfflineQueue()[0].note).toBe('bBasement/b dead spot');

    const collection = await signalService.fetchReports({
      minLat: 12,
      maxLat: 13.5,
      minLng: 77,
      maxLng: 78,
    });

    expect(collection.features).toHaveLength(1);
    expect(collection.features[0].properties.isOfflinePending).toBe(true);
    expect(collection.features[0].properties.quality).toBe('DEAD_ZONE');
  });

  it('enforces client-side rate limiting between consecutive submissions', async () => {
    await signalService.submitReport({
      location: { lat: 35.68, lng: 139.76 },
      signal_quality: 'FAST',
      connection_type: 'WIFI',
      timestamp: Date.now(),
    });

    await expect(
      signalService.submitReport({
        location: { lat: 35.68, lng: 139.76 },
        signal_quality: 'SPOTTY',
        connection_type: 'WIFI',
        timestamp: Date.now(),
      })
    ).rejects.toThrow(/Rate limit active/i);
  });

  it('filters fetched reports by quality and connection type', async () => {
    const all = await signalService.fetchReports({
      minLat: -90,
      maxLat: 90,
      minLng: -180,
      maxLng: 180,
    });
    expect(all.features.length).toBeGreaterThanOrEqual(3);

    const onlyWifiFast = await signalService.fetchReports(
      { minLat: -90, maxLat: 90, minLng: -180, maxLng: 180 },
      { quality: 'FAST', connectionType: 'WIFI' }
    );
    expect(onlyWifiFast.features.length).toBeGreaterThanOrEqual(1);
    expect(
      onlyWifiFast.features.every(
        (f) => f.properties.quality === 'FAST' && f.properties.connectionType === 'WIFI'
      )
    ).toBe(true);
  });

  it('syncs queued offline reports when online in demo mode', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    await signalService.submitReport({
      location: { lat: 35.67, lng: 139.65 },
      signal_quality: 'SPOTTY',
      connection_type: 'CELLULAR',
      timestamp: Date.now(),
    });
    expect(signalService.getOfflineQueue()).toHaveLength(1);

    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    const synced = await signalService.syncOfflineReports();
    expect(synced).toEqual({ synced: 1, remaining: 0 });
    expect(signalService.getOfflineQueue()).toHaveLength(0);
  });

  it('filters fetched reports by carrierQuery and timeRange', async () => {
    const now = Date.now();
    signalService.saveDemoReport({
      location: { lat: 35.67, lng: 139.65 },
      signal_quality: 'DEAD_ZONE',
      connection_type: 'CELLULAR',
      carrier_name: 'RakutenMobile',
      timestamp: now - 1000 * 60 * 60 * 48, // 2 days ago
    });

    const carrierMatch = await signalService.fetchReports(
      { minLat: -90, maxLat: 90, minLng: -180, maxLng: 180 },
      { quality: 'ALL', connectionType: 'ALL', carrierQuery: 'rakuten' }
    );
    expect(carrierMatch.features).toHaveLength(1);
    expect(carrierMatch.features[0].properties.carrierName).toBe('RakutenMobile');

    const last24h = await signalService.fetchReports(
      { minLat: -90, maxLat: 90, minLng: -180, maxLng: 180 },
      { quality: 'ALL', connectionType: 'ALL', timeRange: '24H', carrierQuery: 'rakuten' }
    );
    expect(last24h.features).toHaveLength(0);

    const last7d = await signalService.fetchReports(
      { minLat: -90, maxLat: 90, minLng: -180, maxLng: 180 },
      { quality: 'ALL', connectionType: 'ALL', timeRange: '7D', carrierQuery: 'rakuten' }
    );
    expect(last7d.features).toHaveLength(1);
  });
});
