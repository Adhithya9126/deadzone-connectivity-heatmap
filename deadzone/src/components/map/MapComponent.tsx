import React, { useCallback, useEffect, useRef, useState } from 'react';
import Map, {
  GeolocateControl,
  Layer,
  Marker,
  NavigationControl,
  Popup,
  Source,
} from 'react-map-gl';
import type { MapLayerMouseEvent, MapRef } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Crosshair, WifiOff } from 'lucide-react';
import { heatmapLayer, signalPointHaloLayer, signalPointsLayer } from './HeatmapLayer';
import { signalService } from '../../services/signalService';
import { computeSignalStats, type SignalStats } from '../../utils/stats';
import type {
  MapBounds,
  SignalFeatureCollection,
  SignalFeatureProperties,
  SignalFilterState,
} from '../../types';

// Default Night City fallback coordinates (Tokyo)
const DEFAULT_VIEW_STATE = {
  latitude: 35.6762,
  longitude: 139.6503,
  zoom: 12.5,
  pitch: 45,
  bearing: -17.6,
};

interface SelectedPoint {
  longitude: number;
  latitude: number;
  properties: SignalFeatureProperties;
}

interface MapComponentProps {
  latitude: number | null;
  longitude: number | null;
  geoLoading: boolean;
  filter: SignalFilterState;
  onCenterChange?: (center: { latitude: number; longitude: number }) => void;
  onStatsChange?: (stats: SignalStats) => void;
}

const MapComponent: React.FC<MapComponentProps> = ({
  latitude,
  longitude,
  geoLoading,
  filter,
  onCenterChange,
  onStatsChange,
}) => {
  const mapRef = useRef<MapRef>(null);
  const hasCenteredRef = useRef(false);
  const [viewState, setViewState] = useState(DEFAULT_VIEW_STATE);
  const [heatmapData, setHeatmapData] = useState<SignalFeatureCollection | null>(null);
  const [selectedPoint, setSelectedPoint] = useState<SelectedPoint | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  const getActiveBounds = useCallback((): MapBounds => {
    const mapInstance = mapRef.current?.getMap();
    if (mapInstance) {
      const b = mapInstance.getBounds();
      if (b) {
        return {
          minLat: b.getSouth(),
          maxLat: b.getNorth(),
          minLng: b.getWest(),
          maxLng: b.getEast(),
        };
      }
    }
    return { minLat: -90, maxLat: 90, minLng: -180, maxLng: 180 };
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const bounds = getActiveBounds();
      const data = await signalService.fetchReports(bounds, filter);
      setHeatmapData(data);
      onStatsChange?.(computeSignalStats(data.features));
    } catch (error) {
      console.error('Failed to load map data:', error);
    }
  }, [filter, getActiveBounds, onStatsChange]);

  useEffect(() => {
    let cancelled = false;

    const loadInitial = async () => {
      try {
        const bounds = getActiveBounds();
        const data = await signalService.fetchReports(bounds, filter);
        if (!cancelled) {
          setHeatmapData(data);
          onStatsChange?.(computeSignalStats(data.features));
        }
      } catch (error) {
        console.error('Failed to load map data:', error);
      }
    };

    void loadInitial();

    const handleRefresh = () => {
      void refreshData();
    };
    window.addEventListener('refresh-heatmap', handleRefresh);
    return () => {
      cancelled = true;
      window.removeEventListener('refresh-heatmap', handleRefresh);
    };
  }, [filter, getActiveBounds, onStatsChange, refreshData]);

  // Auto-center Mapbox camera once when GPS lock is first acquired
  useEffect(() => {
    if (latitude !== null && longitude !== null && !hasCenteredRef.current && mapRef.current) {
      hasCenteredRef.current = true;
      mapRef.current.flyTo({
        center: [longitude, latitude],
        zoom: 14.5,
        duration: 900,
      });
      onCenterChange?.({ latitude, longitude });
    }
  }, [latitude, longitude, onCenterChange]);

  const handleCenterOnUser = () => {
    if (latitude === null || longitude === null) return;
    mapRef.current?.flyTo({
      center: [longitude, latitude],
      zoom: 15,
      duration: 900,
    });
  };

  const handleMapLoad = () => {
    const map = mapRef.current?.getMap();
    if (map) {
      try {
        if (map.getLayer('water')) {
          map.setPaintProperty('water', 'fill-color', '#000000');
        }
        const layers = map.getStyle()?.layers ?? [];
        for (const layer of layers) {
          if (layer.id.includes('road') && layer.type === 'line') {
            map.setPaintProperty(layer.id, 'line-color', '#2C2C2C');
          }
        }
      } catch {
        // Ignore style customization failures if Mapbox style structure differs
      }

      if (latitude !== null && longitude !== null && !hasCenteredRef.current) {
        hasCenteredRef.current = true;
        map.flyTo({
          center: [longitude, latitude],
          zoom: 14.5,
          duration: 900,
        });
      }
    }
    void refreshData();
  };

  const handleMapClick = (event: MapLayerMouseEvent) => {
    const feature = event.features?.[0];
    if (!feature || feature.geometry.type !== 'Point') {
      setSelectedPoint(null);
      return;
    }

    const [lng, lat] = feature.geometry.coordinates;
    const props = feature.properties as unknown as SignalFeatureProperties;
    setSelectedPoint({
      latitude: lat,
      longitude: lng,
      properties: props,
    });
  };

  const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN;
  const hasValidToken = Boolean(
    mapboxToken && mapboxToken !== 'your_mapbox_token_here' && !mapboxToken.includes('_here')
  );

  if (!hasValidToken) {
    return (
      <div className="w-full h-full bg-nc-black flex flex-col items-center justify-center p-6 md:p-8 text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #00F0FF 1px, transparent 1px), linear-gradient(to bottom, #00F0FF 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="relative z-10 max-w-lg border border-hologram-blue/50 bg-nc-black/90 p-6 backdrop-blur-md">
          <div className="flex items-center justify-center gap-2 text-trauma-red font-rajdhani text-2xl font-bold mb-3">
            <WifiOff size={22} />
            <span>MAPBOX UPLINK OFFLINE</span>
          </div>
          <p className="text-glitch-white/90 font-barlow text-sm md:text-base mb-5">
            Add a free Mapbox public token as{' '}
            <code className="text-cyber-yellow bg-grid-grey px-2 py-0.5 font-share-tech">
              VITE_MAPBOX_TOKEN
            </code>{' '}
            in <code className="text-hologram-blue font-share-tech">deadzone/.env</code> to enable
            live vector maps and WebGL heatmaps.
          </p>
          <div className="border border-hologram-blue/40 p-3 bg-hologram-blue/10 font-share-tech text-xs text-hologram-blue space-y-1">
            <div>ERR_CODE: MAPBOX_TOKEN_MISSING</div>
            <div>
              LOCAL QUEUE &amp; DEMO TELEMETRY: READY ({heatmapData?.features.length ?? 0} NODES)
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      <Map
        {...viewState}
        ref={mapRef}
        onMove={(evt) => {
          setViewState(evt.viewState);
          onCenterChange?.({
            latitude: evt.viewState.latitude,
            longitude: evt.viewState.longitude,
          });
        }}
        onMoveEnd={() => void refreshData()}
        onLoad={handleMapLoad}
        onClick={handleMapClick}
        onError={(evt) => {
          console.error('Mapbox error:', evt.error);
          setMapError('Map tile connection interrupted.');
        }}
        interactiveLayerIds={['signal-points']}
        style={{ width: '100%', height: '100%' }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        mapboxAccessToken={mapboxToken}
        attributionControl={false}
      >
        <NavigationControl position="top-right" showCompass showZoom />
        <GeolocateControl position="top-right" trackUserLocation showUserHeading />

        {/* User live GPS marker */}
        {latitude !== null && longitude !== null && (
          <Marker latitude={latitude} longitude={longitude} anchor="center">
            <div className="relative flex items-center justify-center" title="Your Location">
              <span className="absolute w-7 h-7 rounded-full bg-hologram-blue/30 animate-ping" />
              <span className="w-3.5 h-3.5 rounded-full bg-hologram-blue border-2 border-nc-black shadow-[0_0_10px_#00F0FF]" />
            </div>
          </Marker>
        )}

        {/* Heatmap + Zoomed Point Layers */}
        {heatmapData && (
          <Source id="signal-reports-source" type="geojson" data={heatmapData}>
            <Layer {...heatmapLayer} />
            <Layer {...signalPointHaloLayer} />
            <Layer {...signalPointsLayer} />
          </Source>
        )}

        {/* Point Inspector Popup */}
        {selectedPoint && (
          <Popup
            latitude={selectedPoint.latitude}
            longitude={selectedPoint.longitude}
            anchor="bottom"
            onClose={() => setSelectedPoint(null)}
            closeOnClick={false}
          >
            <div className="min-w-[190px] text-xs space-y-1.5">
              <div className="flex items-center justify-between gap-2 border-b border-hologram-blue/30 pb-1">
                <span
                  className={
                    selectedPoint.properties.quality === 'DEAD_ZONE'
                      ? 'text-trauma-red font-bold'
                      : selectedPoint.properties.quality === 'SPOTTY'
                        ? 'text-cyber-yellow font-bold'
                        : 'text-scanning-green font-bold'
                  }
                >
                  {selectedPoint.properties.quality.replace('_', ' ')}
                </span>
                <span className="text-hologram-blue">
                  {selectedPoint.properties.connectionType}
                </span>
              </div>

              {selectedPoint.properties.carrierName && (
                <div className="text-glitch-white">
                  NET:{' '}
                  <span className="text-cyber-yellow">{selectedPoint.properties.carrierName}</span>
                </div>
              )}

              {selectedPoint.properties.note && (
                <p className="text-glitch-white/85 font-barlow text-xs leading-snug">
                  {selectedPoint.properties.note}
                </p>
              )}

              <div className="text-[10px] text-glitch-white/55 pt-1 flex items-center justify-between">
                <span>
                  {new Date(Number(selectedPoint.properties.timestamp)).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
                {selectedPoint.properties.isOfflinePending && (
                  <span className="text-cyber-yellow">PENDING SYNC</span>
                )}
              </div>
            </div>
          </Popup>
        )}
      </Map>

      {/* Center on Me HUD Button */}
      {latitude !== null && longitude !== null && (
        <button
          type="button"
          onClick={handleCenterOnUser}
          aria-label="Center map on your location"
          title="Center on Me"
          className="fixed bottom-28 right-6 z-30 p-3 bg-nc-black/90 border border-hologram-blue/60 text-hologram-blue hover:text-cyber-yellow hover:border-cyber-yellow shadow-[0_0_12px_rgba(0,240,255,0.2)] transition-colors cursor-pointer"
        >
          <Crosshair size={20} />
        </button>
      )}

      {/* Map error banner */}
      {mapError && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 border border-trauma-red bg-nc-black/90 px-4 py-2 text-xs font-share-tech text-trauma-red">
          {mapError}
        </div>
      )}

      {/* Initial Satellite Acquiring Indicator (non-blocking pill) */}
      {geoLoading && (
        <div className="absolute top-24 left-4 md:left-8 z-20 border border-cyber-yellow/60 bg-nc-black/85 px-3 py-1.5 text-xs font-share-tech text-cyber-yellow animate-pulse pointer-events-none">
          ACQUIRING SATELLITE LINK...
        </div>
      )}
    </div>
  );
};

export default MapComponent;
