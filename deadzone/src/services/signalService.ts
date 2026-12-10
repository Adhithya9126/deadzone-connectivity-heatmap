import { isSupabaseConfigured, supabase } from './supabase';
import { encodeGeohash } from '../utils/geohash';
import type {
  MapBounds,
  SignalFeature,
  SignalFeatureCollection,
  SignalFilterState,
  SignalQuality,
  SignalReport,
  SignalReportRow,
  TimeRangeFilter,
} from '../types';

const OFFLINE_QUEUE_KEY = 'deadzone_offline_queue';
const DEMO_REPORTS_KEY = 'deadzone_demo_reports';
const ANON_USER_KEY = 'deadzone_anon_user_id';
const LAST_REPORT_TS_KEY = 'deadzone_last_report_ts';
const RATE_LIMIT_MS = 60_000;

export interface SubmitReportResult {
  status: 'synced' | 'queued' | 'demo';
  message: string;
  report: SignalReport;
}

const DEMO_SEED_REPORTS: SignalReport[] = [
  {
    id: 'demo-1',
    location: { lat: 35.6762, lng: 139.6503, geohash: encodeGeohash(35.6762, 139.6503) },
    signal_quality: 'DEAD_ZONE',
    connection_type: 'CELLULAR',
    carrier_name: 'SoftBank',
    note: 'Subway concourse B2 — zero bars',
    timestamp: Date.now() - 1000 * 60 * 18,
    user_id: 'demo-runner-01',
  },
  {
    id: 'demo-2',
    location: { lat: 35.6812, lng: 139.7671, geohash: encodeGeohash(35.6812, 139.7671) },
    signal_quality: 'FAST',
    connection_type: 'WIFI',
    carrier_name: 'Cafe_Fiber_5G',
    note: 'Low latency, 240 Mbps down',
    timestamp: Date.now() - 1000 * 60 * 42,
    user_id: 'demo-runner-02',
  },
  {
    id: 'demo-3',
    location: { lat: 35.6595, lng: 139.7004, geohash: encodeGeohash(35.6595, 139.7004) },
    signal_quality: 'SPOTTY',
    connection_type: 'CELLULAR',
    carrier_name: 'Docomo',
    note: 'Heavy packet loss near crossing',
    timestamp: Date.now() - 1000 * 60 * 75,
    user_id: 'demo-runner-03',
  },
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function dispatchQueueUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('offline-queue-updated'));
  }
}

function qualityToMagnitude(quality: SignalQuality): number {
  switch (quality) {
    case 'DEAD_ZONE':
      return 1.0;
    case 'SPOTTY':
      return 0.6;
    case 'FAST':
      return 0.3;
  }
}

function sanitizeText(value: string | undefined, maxLength: number): string | undefined {
  if (!value) return undefined;
  const cleaned = value.replace(/[<>]/g, '').trim();
  if (!cleaned) return undefined;
  return cleaned.slice(0, maxLength);
}

export function isValidCoordinates(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function createUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getOrCreateAnonymousUserId(): string {
  const existing = localStorage.getItem(ANON_USER_KEY);
  if (existing) return existing;
  const created = createUuid();
  localStorage.setItem(ANON_USER_KEY, created);
  return created;
}

function reportToFeature(report: SignalReport, isOfflinePending = false): SignalFeature {
  return {
    type: 'Feature',
    properties: {
      id: report.id,
      mag: qualityToMagnitude(report.signal_quality),
      quality: report.signal_quality,
      connectionType: report.connection_type,
      carrierName: report.carrier_name,
      note: report.note,
      timestamp: report.timestamp,
      isOfflinePending,
    },
    geometry: {
      type: 'Point',
      coordinates: [report.location.lng, report.location.lat],
    },
  };
}

function isWithinBounds(lat: number, lng: number, bounds: MapBounds): boolean {
  return (
    lat >= bounds.minLat &&
    lat <= bounds.maxLat &&
    lng >= bounds.minLng &&
    lng <= bounds.maxLng
  );
}

function getTimeCutoffMs(timeRange?: TimeRangeFilter, now = Date.now()): number | null {
  switch (timeRange) {
    case '24H':
      return now - 24 * 60 * 60 * 1000;
    case '7D':
      return now - 7 * 24 * 60 * 60 * 1000;
    case '30D':
      return now - 30 * 24 * 60 * 60 * 1000;
    default:
      return null;
  }
}

function matchesFilter(report: SignalReport, filter?: SignalFilterState): boolean {
  if (!filter) return true;
  if (filter.quality !== 'ALL' && report.signal_quality !== filter.quality) return false;
  if (filter.connectionType !== 'ALL' && report.connection_type !== filter.connectionType) {
    return false;
  }

  const cutoff = getTimeCutoffMs(filter.timeRange);
  if (cutoff !== null && report.timestamp < cutoff) {
    return false;
  }

  const carrierQuery = filter.carrierQuery?.trim().toLowerCase();
  if (carrierQuery) {
    const carrier = (report.carrier_name ?? '').toLowerCase();
    if (!carrier.includes(carrierQuery)) {
      return false;
    }
  }

  return true;
}

export const signalService = {
  getRemainingCooldownSeconds(now = Date.now()): number {
    const raw = localStorage.getItem(LAST_REPORT_TS_KEY);
    if (!raw) return 0;
    const lastTs = Number(raw);
    if (!Number.isFinite(lastTs)) return 0;
    const elapsed = now - lastTs;
    if (elapsed >= RATE_LIMIT_MS) return 0;
    return Math.ceil((RATE_LIMIT_MS - elapsed) / 1000);
  },

  resetRateLimit() {
    localStorage.removeItem(LAST_REPORT_TS_KEY);
  },

  getOfflineQueue(): SignalReport[] {
    return safeReadJson<SignalReport[]>(OFFLINE_QUEUE_KEY, []);
  },

  queueOfflineReport(report: SignalReport) {
    const queue = this.getOfflineQueue();
    queue.push(report);
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
    dispatchQueueUpdated();
  },

  getDemoReports(): SignalReport[] {
    const stored = safeReadJson<SignalReport[] | null>(DEMO_REPORTS_KEY, null);
    if (stored === null) {
      localStorage.setItem(DEMO_REPORTS_KEY, JSON.stringify(DEMO_SEED_REPORTS));
      return DEMO_SEED_REPORTS;
    }
    return stored;
  },

  saveDemoReport(report: SignalReport) {
    const reports = this.getDemoReports();
    const withId: SignalReport = {
      ...report,
      id: report.id ?? `demo-${Date.now()}`,
    };
    reports.push(withId);
    localStorage.setItem(DEMO_REPORTS_KEY, JSON.stringify(reports));
    return withId;
  },

  async submitReport(
    input: Omit<SignalReport, 'id' | 'user_id'> & { bypassRateLimit?: boolean }
  ): Promise<SubmitReportResult> {
    if (!isValidCoordinates(input.location.lat, input.location.lng)) {
      throw new Error('Invalid coordinates: latitude/longitude out of bounds.');
    }

    if (!input.bypassRateLimit) {
      const remaining = this.getRemainingCooldownSeconds();
      if (remaining > 0) {
        throw new Error(`Rate limit active. Wait ${remaining}s before transmitting another report.`);
      }
    }

    const prepared: SignalReport = {
      location: {
        lat: Number(input.location.lat.toFixed(6)),
        lng: Number(input.location.lng.toFixed(6)),
        geohash:
          input.location.geohash ??
          encodeGeohash(input.location.lat, input.location.lng),
      },
      signal_quality: input.signal_quality,
      connection_type: input.connection_type,
      carrier_name: sanitizeText(input.carrier_name, 64),
      note: sanitizeText(input.note, 280),
      timestamp: input.timestamp || Date.now(),
      user_id: getOrCreateAnonymousUserId(),
    };

    localStorage.setItem(LAST_REPORT_TS_KEY, String(Date.now()));

    // Demo mode when Supabase env vars are absent/invalid
    if (!isSupabaseConfigured) {
      if (!navigator.onLine) {
        this.queueOfflineReport(prepared);
        return {
          status: 'queued',
          message: 'Offline mode: Report cached locally and added to map.',
          report: prepared,
        };
      }

      const saved = this.saveDemoReport(prepared);
      return {
        status: 'demo',
        message: 'Signal logged in local demo mode (configure Supabase for cloud sync).',
        report: saved,
      };
    }

    // Offline queueing when network is unavailable
    if (!navigator.onLine) {
      this.queueOfflineReport(prepared);
      return {
        status: 'queued',
        message: 'No network detected: Report cached locally. Will auto-sync when online.',
        report: prepared,
      };
    }

    try {
      const { data, error } = await supabase
        .from('signal_reports')
        .insert([
          {
            location: `POINT(${prepared.location.lng} ${prepared.location.lat})`,
            lat: prepared.location.lat,
            lng: prepared.location.lng,
            signal_quality: prepared.signal_quality,
            connection_type: prepared.connection_type,
            carrier_name: prepared.carrier_name ?? null,
            note: prepared.note ?? null,
            timestamp: new Date(prepared.timestamp).toISOString(),
            user_id: prepared.user_id ?? null,
          },
        ])
        .select();

      if (error) throw error;

      const insertedRow = (data as SignalReportRow[] | null)?.[0];
      return {
        status: 'synced',
        message: 'Signal telemetry uploaded to DeadZone grid.',
        report: insertedRow
          ? {
              ...prepared,
              id: insertedRow.id,
            }
          : prepared,
      };
    } catch (error) {
      console.warn('Upload failed, caching report in offline queue:', error);
      this.queueOfflineReport(prepared);
      return {
        status: 'queued',
        message: 'Uplink interrupted: Report cached locally and queued for retry.',
        report: prepared,
      };
    }
  },

  async syncOfflineReports(): Promise<{ synced: number; remaining: number }> {
    if (!navigator.onLine) {
      return { synced: 0, remaining: this.getOfflineQueue().length };
    }

    const queue = this.getOfflineQueue();
    if (queue.length === 0) {
      return { synced: 0, remaining: 0 };
    }

    if (!isSupabaseConfigured) {
      for (const report of queue) {
        this.saveDemoReport(report);
      }
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify([]));
      dispatchQueueUpdated();
      return { synced: queue.length, remaining: 0 };
    }

    const remainingQueue: SignalReport[] = [];
    let syncedCount = 0;

    for (const report of queue) {
      try {
        const { error } = await supabase.from('signal_reports').insert([
          {
            location: `POINT(${report.location.lng} ${report.location.lat})`,
            lat: report.location.lat,
            lng: report.location.lng,
            signal_quality: report.signal_quality,
            connection_type: report.connection_type,
            carrier_name: report.carrier_name ?? null,
            note: report.note ?? null,
            timestamp: new Date(report.timestamp).toISOString(),
            user_id: report.user_id ?? null,
          },
        ]);

        if (error) throw error;
        syncedCount += 1;
      } catch (err) {
        console.error('Failed to sync offline report:', err);
        remainingQueue.push(report);
      }
    }

    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remainingQueue));
    dispatchQueueUpdated();

    if (syncedCount > 0 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('refresh-heatmap'));
    }

    return { synced: syncedCount, remaining: remainingQueue.length };
  },

  async fetchReports(
    bounds: MapBounds,
    filter?: SignalFilterState
  ): Promise<SignalFeatureCollection> {
    const features: SignalFeature[] = [];

    if (isSupabaseConfigured && navigator.onLine) {
      let query = supabase
        .from('signal_reports')
        .select('id, lat, lng, signal_quality, connection_type, carrier_name, note, timestamp, user_id')
        .gte('lat', bounds.minLat)
        .lte('lat', bounds.maxLat)
        .gte('lng', bounds.minLng)
        .lte('lng', bounds.maxLng)
        .order('timestamp', { ascending: false })
        .limit(1000);

      if (filter && filter.quality !== 'ALL') {
        query = query.eq('signal_quality', filter.quality);
      }
      if (filter && filter.connectionType !== 'ALL') {
        query = query.eq('connection_type', filter.connectionType);
      }
      const cutoff = getTimeCutoffMs(filter?.timeRange);
      if (cutoff !== null) {
        query = query.gte('timestamp', new Date(cutoff).toISOString());
      }
      const carrierQuery = filter?.carrierQuery?.trim();
      if (carrierQuery) {
        query = query.ilike('carrier_name', `%${carrierQuery}%`);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching reports from Supabase:', error);
      } else if (data) {
        for (const row of data as SignalReportRow[]) {
          const report: SignalReport = {
            id: row.id,
            location: { lat: row.lat, lng: row.lng },
            signal_quality: row.signal_quality,
            connection_type: row.connection_type,
            carrier_name: row.carrier_name ?? undefined,
            note: row.note ?? undefined,
            timestamp: new Date(row.timestamp).getTime(),
            user_id: row.user_id ?? undefined,
          };
          features.push(reportToFeature(report, false));
        }
      }
    } else if (!isSupabaseConfigured) {
      for (const report of this.getDemoReports()) {
        if (
          isWithinBounds(report.location.lat, report.location.lng, bounds) &&
          matchesFilter(report, filter)
        ) {
          features.push(reportToFeature(report, false));
        }
      }
    }

    // Always overlay pending offline reports so the user sees their own local submissions immediately
    const pendingOffline = this.getOfflineQueue();
    for (const report of pendingOffline) {
      if (
        isWithinBounds(report.location.lat, report.location.lng, bounds) &&
        matchesFilter(report, filter)
      ) {
        features.push(reportToFeature(report, true));
      }
    }

    return {
      type: 'FeatureCollection',
      features,
    };
  },
};
