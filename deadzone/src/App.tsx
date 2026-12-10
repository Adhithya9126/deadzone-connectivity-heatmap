import { useCallback, useEffect, useState } from 'react';
import { CloudOff, Download, Radio, RefreshCw, Wifi } from 'lucide-react';
import Layout from './components/ui/Layout';
import MapComponent from './components/map/MapComponent';
import GlitchText from './components/ui/GlitchText';
import GlassCard from './components/ui/GlassCard';
import ReportButton from './components/map/ReportButton';
import ReportModal from './components/map/ReportModal';
import CyberIcon from './components/ui/CyberIcon';
import ToastBanner, { type ToastMessage, type ToastVariant } from './components/ui/ToastBanner';
import { useGeolocation } from './hooks/useGeolocation';
import { signalService } from './services/signalService';
import { isSupabaseConfigured } from './services/supabase';
import type {
  ConnectionType,
  SignalFilterState,
  SignalQuality,
  TimeRangeFilter,
} from './types';
import type { SignalStats } from './utils/stats';
import { DEFAULT_SIGNAL_FILTER, hasActiveSignalFilters } from './utils/filters';
import { cn } from './utils/cn';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function App() {
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlineQueueCount, setOfflineQueueCount] = useState(() =>
    signalService.getOfflineQueue().length
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [signalStats, setSignalStats] = useState<SignalStats>({
    total: 0,
    deadZones: 0,
    spotty: 0,
    fast: 0,
    pendingOffline: 0,
    deadZonePercent: 0,
  });
  const [mapCenter, setMapCenter] = useState({ latitude: 35.6762, longitude: 139.6503 });
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [modalKey, setModalKey] = useState(0);
  const [filter, setFilter] = useState<SignalFilterState>(DEFAULT_SIGNAL_FILTER);

  const geo = useGeolocation();

  const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    setToast({ id: Date.now(), message, variant });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const refreshQueueCount = useCallback(() => {
    setOfflineQueueCount(signalService.getOfflineQueue().length);
  }, []);

  const handleSync = useCallback(async () => {
    if (!navigator.onLine) return;
    setIsSyncing(true);
    try {
      const result = await signalService.syncOfflineReports();
      if (result.synced > 0) {
        showToast(`Synced ${result.synced} offline report(s) to grid.`, 'success');
      } else if (result.remaining > 0) {
        showToast(`${result.remaining} report(s) still pending uplink.`, 'warning');
      }
    } finally {
      refreshQueueCount();
      setIsSyncing(false);
    }
  }, [refreshQueueCount, showToast]);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      handleSync();
    };
    const onOffline = () => {
      setIsOnline(false);
    };
    const onQueueUpdated = () => {
      refreshQueueCount();
    };
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('offline-queue-updated', onQueueUpdated);
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);

    handleSync();

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('offline-queue-updated', onQueueUpdated);
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    };
  }, [handleSync, refreshQueueCount]);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const gpsStatusLabel =
    geo.latitude !== null && geo.longitude !== null
      ? 'GPS: LOCKED'
      : geo.loading
        ? 'GPS: SCANNING'
        : 'GPS: OFFLINE';

  const gpsIsLocked = geo.latitude !== null && geo.longitude !== null;

  return (
    <Layout>
      <div className="relative w-full h-full">
        {/* Map Background */}
        <div className="absolute inset-0 z-0">
          <MapComponent
            latitude={geo.latitude}
            longitude={geo.longitude}
            geoLoading={geo.loading}
            filter={filter}
            onCenterChange={setMapCenter}
            onStatsChange={setSignalStats}
          />
        </div>

        {/* HUD Overlay */}
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
        <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 md:p-6">
          {/* Header */}
          <header className="flex flex-wrap justify-between items-start gap-3">
            <GlassCard className="pointer-events-auto rounded-none border-t-2 border-t-cyber-yellow min-w-[260px] sm:min-w-[300px] [&>div:last-child]:p-4">
              <div className="flex items-center gap-3">
                <CyberIcon icon={Wifi} className="text-hologram-blue animate-pulse" glow />
                <div>
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-rajdhani font-bold tracking-tighter leading-none">
                    <GlitchText text="DEADZONE" />
                  </h1>
                  <div className="text-[11px] font-share-tech text-hologram-blue mt-1 tracking-widest flex items-center gap-2">
                    <span>NET_COVERAGE_V1.0</span>
                    <span className={isOnline ? 'text-trauma-red animate-pulse' : 'text-cyber-yellow'}>
                      ● {isOnline ? 'LIVE' : 'OFFLINE'}
                    </span>
                    {!isSupabaseConfigured && (
                      <span className="text-cyber-yellow/90 border border-cyber-yellow/40 px-1.5 py-0.5 text-[10px]">
                        DEMO
                      </span>
                    )}
                  </div>
                  {/* Compact Mobile Telemetry Row */}
                  <div className="sm:hidden flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 pt-2 border-t border-grid-grey/60 font-share-tech text-[10px]">
                    <span
                      className={
                        gpsIsLocked
                          ? 'text-scanning-green'
                          : geo.loading
                            ? 'text-cyber-yellow'
                            : 'text-trauma-red'
                      }
                    >
                      {gpsStatusLabel}
                    </span>
                    <span className="text-hologram-blue">NODES:{signalStats.total}</span>
                    {offlineQueueCount > 0 && (
                      <button
                        type="button"
                        onClick={handleSync}
                        disabled={!isOnline || isSyncing}
                        className="text-cyber-yellow underline cursor-pointer disabled:opacity-50"
                      >
                        SYNC({offlineQueueCount})
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Right Status HUD (shifted left of Mapbox top-right controls on desktop) */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-2 md:mr-12">
              {installPrompt && (
                <button
                  type="button"
                  onClick={handleInstallApp}
                  className="flex items-center gap-1.5 px-3 py-2 bg-cyber-yellow text-nc-black font-rajdhani font-bold uppercase text-xs tracking-wider hover:shadow-[0_0_12px_#FCEE0A] transition-shadow cursor-pointer"
                >
                  <Download size={14} />
                  Install PWA
                </button>
              )}

              <GlassCard
                className={cn(
                  'hidden sm:block [&>div:last-child]:py-2 [&>div:last-child]:px-4 font-share-tech text-xs border',
                  isOnline
                    ? 'text-scanning-green border-scanning-green/35'
                    : 'text-trauma-red border-trauma-red/50'
                )}
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        'w-2 h-2 rounded-full',
                        gpsIsLocked
                          ? 'bg-scanning-green animate-ping'
                          : geo.loading
                            ? 'bg-cyber-yellow animate-pulse'
                            : 'bg-trauma-red'
                      )}
                    />
                    <span
                      className={
                        gpsIsLocked
                          ? 'text-scanning-green'
                          : geo.loading
                            ? 'text-cyber-yellow'
                            : 'text-trauma-red'
                      }
                    >
                      {gpsStatusLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isOnline ? <CyberIcon icon={Radio} size={14} /> : <CloudOff size={14} />}
                    <span>{isOnline ? 'NET: ONLINE' : 'NET: OFFLINE'}</span>
                  </div>

                  <div className="text-hologram-blue">NODES: {signalStats.total}</div>

                  {signalStats.total > 0 && (
                    <div className="hidden lg:flex items-center gap-2 text-[11px] border-l border-grid-grey pl-3">
                      <span className="text-trauma-red">DEAD:{signalStats.deadZones}</span>
                      <span className="text-cyber-yellow">SPOT:{signalStats.spotty}</span>
                      <span className="text-scanning-green">FAST:{signalStats.fast}</span>
                    </div>
                  )}

                  {offlineQueueCount > 0 && (
                    <button
                      type="button"
                      onClick={handleSync}
                      disabled={!isOnline || isSyncing}
                      className="flex items-center gap-1 text-cyber-yellow hover:underline cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw size={12} className={isSyncing ? 'animate-spin' : ''} />
                      <span>QUEUE: {offlineQueueCount}</span>
                    </button>
                  )}
                </div>
              </GlassCard>
            </div>
          </header>

          {/* Bottom-left Legend & Filter HUD */}
          <div className="pointer-events-auto max-w-md pr-20">
            <GlassCard className="[&>div:last-child]:p-3 border-hologram-blue/35">
              <div className="flex flex-wrap items-center gap-2 font-share-tech text-[11px]">
                <span className="text-hologram-blue uppercase mr-1">Filter:</span>
                {(
                  [
                    { key: 'ALL', label: 'All', dot: 'bg-hologram-blue' },
                    { key: 'DEAD_ZONE', label: 'Dead', dot: 'bg-trauma-red' },
                    { key: 'SPOTTY', label: 'Spotty', dot: 'bg-cyber-yellow' },
                    { key: 'FAST', label: 'Fast', dot: 'bg-scanning-green' },
                  ] as { key: SignalQuality | 'ALL'; label: string; dot: string }[]
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setFilter((prev) => ({ ...prev, quality: item.key }))}
                    className={cn(
                      'flex items-center gap-1.5 px-2 py-1 border transition-colors cursor-pointer uppercase',
                      filter.quality === item.key
                        ? 'border-cyber-yellow bg-cyber-yellow/15 text-cyber-yellow'
                        : 'border-grid-grey text-glitch-white/75 hover:border-hologram-blue/60'
                    )}
                  >
                    <span className={cn('w-2 h-2 rounded-full', item.dot)} />
                    {item.label}
                  </button>
                ))}

                <span className="text-grid-grey hidden sm:inline">|</span>

                {(
                  [
                    { key: 'ALL', label: 'Any Link' },
                    { key: 'CELLULAR', label: 'Cell' },
                    { key: 'WIFI', label: 'WiFi' },
                  ] as { key: ConnectionType | 'ALL'; label: string }[]
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setFilter((prev) => ({ ...prev, connectionType: item.key }))}
                    className={cn(
                      'px-2 py-1 border transition-colors cursor-pointer uppercase',
                      filter.connectionType === item.key
                        ? 'border-hologram-blue bg-hologram-blue/15 text-hologram-blue'
                        : 'border-grid-grey text-glitch-white/75 hover:border-hologram-blue/60'
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 font-share-tech text-[11px] mt-2 pt-2 border-t border-grid-grey/60">
                <span className="text-hologram-blue uppercase mr-1">Window:</span>
                {(['ALL', '24H', '7D', '30D'] as TimeRangeFilter[]).map((windowKey) => (
                  <button
                    key={windowKey}
                    type="button"
                    onClick={() => setFilter((prev) => ({ ...prev, timeRange: windowKey }))}
                    className={cn(
                      'px-2 py-0.5 border transition-colors cursor-pointer uppercase',
                      (filter.timeRange ?? 'ALL') === windowKey
                        ? 'border-scanning-green bg-scanning-green/15 text-scanning-green'
                        : 'border-grid-grey text-glitch-white/75 hover:border-hologram-blue/60'
                    )}
                  >
                    {windowKey}
                  </button>
                ))}

                <input
                  type="text"
                  value={filter.carrierQuery ?? ''}
                  onChange={(e) => setFilter((prev) => ({ ...prev, carrierQuery: e.target.value }))}
                  placeholder="Carrier / SSID..."
                  aria-label="Filter by carrier or network name"
                  className="ml-auto min-w-[120px] flex-1 bg-nc-black/80 border border-grid-grey focus:border-hologram-blue px-2 py-0.5 text-[11px] text-glitch-white placeholder:text-glitch-white/40 focus:outline-none"
                />

                {hasActiveSignalFilters(filter) && (
                  <button
                    type="button"
                    onClick={() => setFilter(DEFAULT_SIGNAL_FILTER)}
                    className="px-2 py-0.5 border border-trauma-red/70 text-trauma-red hover:bg-trauma-red/15 transition-colors cursor-pointer uppercase"
                  >
                    Reset
                  </button>
                )}
              </div>
            </GlassCard>
          </div>
        </div>

        {/* Floating Action Button */}
        <ReportButton
          onClick={() => {
            setModalKey((k) => k + 1);
            setIsReportModalOpen(true);
          }}
        />

        {/* Report Modal */}
        <ReportModal
          key={modalKey}
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
          latitude={geo.latitude}
          longitude={geo.longitude}
          geoLoading={geo.loading}
          geoError={geo.error}
          onRetryGeolocation={geo.refresh}
          fallbackCenter={mapCenter}
          onSubmitted={(msg, status) =>
            showToast(msg, status === 'queued' ? 'warning' : 'success')
          }
        />
      </div>
    </Layout>
  );
}

export default App;
