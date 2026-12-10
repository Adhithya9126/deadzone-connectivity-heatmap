import type { Feature, FeatureCollection, Point } from 'geojson';

export type SignalQuality = 'DEAD_ZONE' | 'SPOTTY' | 'FAST';
export type ConnectionType = 'WIFI' | 'CELLULAR';
export type TimeRangeFilter = 'ALL' | '24H' | '7D' | '30D';

export interface ReportLocation {
  lat: number;
  lng: number;
  geohash?: string;
}

export interface SignalReport {
  id?: string;
  location: ReportLocation;
  signal_quality: SignalQuality;
  connection_type: ConnectionType;
  carrier_name?: string;
  note?: string;
  timestamp: number;
  user_id?: string;
}

export interface SignalReportRow {
  id: string;
  created_at?: string;
  lat: number;
  lng: number;
  signal_quality: SignalQuality;
  connection_type: ConnectionType;
  carrier_name: string | null;
  note: string | null;
  timestamp: string;
  user_id: string | null;
}

export interface MapBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export interface SignalFeatureProperties {
  id?: string;
  mag: number;
  quality: SignalQuality;
  connectionType: ConnectionType;
  carrierName?: string;
  note?: string;
  timestamp: number;
  isOfflinePending?: boolean;
}

export type SignalFeature = Feature<Point, SignalFeatureProperties>;
export type SignalFeatureCollection = FeatureCollection<Point, SignalFeatureProperties>;

export interface SignalFilterState {
  quality: SignalQuality | 'ALL';
  connectionType: ConnectionType | 'ALL';
  timeRange?: TimeRangeFilter;
  carrierQuery?: string;
}
