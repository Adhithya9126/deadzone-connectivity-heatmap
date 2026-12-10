import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Radio,
  RefreshCw,
  Signal,
  SignalHigh,
  SignalLow,
  SignalZero,
  Wifi,
  X,
} from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import ChippedButton from '../ui/ChippedButton';
import CyberIcon from '../ui/CyberIcon';
import GlitchText from '../ui/GlitchText';
import { signalService } from '../../services/signalService';
import { encodeGeohash } from '../../utils/geohash';
import type { ConnectionType, SignalQuality } from '../../types';
import { cn } from '../../utils/cn';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  latitude: number | null;
  longitude: number | null;
  geoLoading: boolean;
  geoError: GeolocationPositionError | null;
  onRetryGeolocation?: () => void;
  fallbackCenter?: { latitude: number; longitude: number };
  onSubmitted?: (message: string, status: 'synced' | 'queued' | 'demo') => void;
}

const QUALITY_OPTIONS: {
  value: SignalQuality;
  label: string;
  sublabel: string;
  icon: typeof SignalZero;
  activeClass: string;
}[] = [
  {
    value: 'DEAD_ZONE',
    label: 'Dead Zone',
    sublabel: 'No Signal / Unusable',
    icon: SignalZero,
    activeClass:
      'border-trauma-red bg-trauma-red/20 text-trauma-red shadow-[0_0_15px_rgba(255,0,60,0.3)]',
  },
  {
    value: 'SPOTTY',
    label: 'Spotty',
    sublabel: 'Weak / High Latency',
    icon: SignalLow,
    activeClass:
      'border-cyber-yellow bg-cyber-yellow/20 text-cyber-yellow shadow-[0_0_15px_rgba(252,238,10,0.25)]',
  },
  {
    value: 'FAST',
    label: 'Fast',
    sublabel: 'Strong / Reliable',
    icon: SignalHigh,
    activeClass:
      'border-scanning-green bg-scanning-green/20 text-scanning-green shadow-[0_0_15px_rgba(0,255,159,0.25)]',
  },
];

const QUICK_CARRIERS = ['Jio', 'Airtel', 'AT&T', 'T-Mobile', 'Verizon', 'Public WiFi'];

const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  latitude,
  longitude,
  geoLoading,
  geoError,
  onRetryGeolocation,
  fallbackCenter,
  onSubmitted,
}) => {
  const [signalQuality, setSignalQuality] = useState<SignalQuality>('DEAD_ZONE');
  const [connectionType, setConnectionType] = useState<ConnectionType>('CELLULAR');
  const [carrierName, setCarrierName] = useState('');
  const [note, setNote] = useState('');
  const [useMapCenterFallback, setUseMapCenterFallback] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const cooldownSeconds = signalService.getRemainingCooldownSeconds(nowMs);

  const hasGpsFix = latitude !== null && longitude !== null;
  const activeLat = hasGpsFix
    ? latitude
    : useMapCenterFallback && fallbackCenter
      ? fallbackCenter.latitude
      : null;
  const activeLng = hasGpsFix
    ? longitude
    : useMapCenterFallback && fallbackCenter
      ? fallbackCenter.longitude
      : null;

  const handleClose = () => {
    if (submitting) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        setErrorMessage(null);
        setSuccessMessage(null);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, submitting, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (activeLat === null || activeLng === null) {
      setErrorMessage(
        'Location coordinates are required. Enable GPS or toggle map-center fallback.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await signalService.submitReport({
        location: {
          lat: activeLat,
          lng: activeLng,
          geohash: encodeGeohash(activeLat, activeLng),
        },
        signal_quality: signalQuality,
        connection_type: connectionType,
        carrier_name: carrierName || undefined,
        note: note || undefined,
        timestamp: Date.now(),
      });

      setSuccessMessage(result.message);
      setNowMs(Date.now());
      window.dispatchEvent(new CustomEvent('refresh-heatmap'));
      onSubmitted?.(result.message, result.status);

      window.setTimeout(() => {
        setCarrierName('');
        setNote('');
        setSuccessMessage(null);
        onClose();
      }, 1100);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Transmission error. Unable to log report.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-nc-black/80 backdrop-blur-sm p-0 sm:p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', damping: 24, stiffness: 280 }}
            className="w-full sm:max-w-lg max-h-[95dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <GlassCard className="border-t-2 border-t-cyber-yellow rounded-none sm:rounded-sm">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 mb-5 pb-3 border-b border-hologram-blue/30">
                <div>
                  <div className="flex items-center gap-2 text-xs font-share-tech text-hologram-blue tracking-widest mb-1">
                    <CyberIcon icon={Radio} size={14} glow />
                    <span>TELEMETRY_UPLINK // V1.0</span>
                  </div>
                  <h2
                    id="report-modal-title"
                    className="text-2xl font-rajdhani font-bold tracking-wide text-glitch-white"
                  >
                    <GlitchText text="REPORT SIGNAL" />
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={submitting}
                  aria-label="Close report modal"
                  className="p-2 text-hologram-blue hover:text-cyber-yellow hover:bg-hologram-blue/10 border border-hologram-blue/40 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Geolocation Telemetry */}
                <div className="border border-grid-grey bg-nc-black/70 p-3 font-share-tech text-xs">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="flex items-center gap-1.5 text-hologram-blue uppercase">
                      <MapPin size={14} />
                      {hasGpsFix
                        ? 'GPS LOCK ACQUIRED'
                        : useMapCenterFallback
                          ? 'MAP CENTER FALLBACK'
                          : geoLoading
                            ? 'ACQUIRING SATELLITE...'
                            : 'GPS SIGNAL UNAVAILABLE'}
                    </span>
                    {!hasGpsFix && onRetryGeolocation && (
                      <button
                        type="button"
                        onClick={onRetryGeolocation}
                        className="flex items-center gap-1 text-cyber-yellow hover:underline cursor-pointer"
                      >
                        <RefreshCw size={12} />
                        RETRY
                      </button>
                    )}
                  </div>

                  {activeLat !== null && activeLng !== null ? (
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-scanning-green">
                      <span>LAT: {activeLat.toFixed(5)}</span>
                      <span>LNG: {activeLng.toFixed(5)}</span>
                      <span>HASH: {encodeGeohash(activeLat, activeLng)}</span>
                    </div>
                  ) : (
                    <div className="text-trauma-red space-y-2">
                      <p>{geoError?.message ?? 'Waiting for location fix...'}</p>
                      {fallbackCenter && (
                        <label className="flex items-center gap-2 text-glitch-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={useMapCenterFallback}
                            onChange={(e) => setUseMapCenterFallback(e.target.checked)}
                            className="accent-cyber-yellow"
                          />
                          <span>
                            Use current map center ({fallbackCenter.latitude.toFixed(4)},{' '}
                            {fallbackCenter.longitude.toFixed(4)})
                          </span>
                        </label>
                      )}
                    </div>
                  )}
                </div>

                {/* Signal Quality */}
                <div>
                  <label className="block text-xs font-share-tech uppercase tracking-widest text-hologram-blue mb-2">
                    01 // Signal Status *
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {QUALITY_OPTIONS.map((option) => {
                      const isSelected = signalQuality === option.value;
                      const Icon = option.icon;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setSignalQuality(option.value)}
                          aria-pressed={isSelected}
                          className={cn(
                            'p-3 border text-left transition-all cursor-pointer flex flex-col gap-1.5',
                            isSelected
                              ? option.activeClass
                              : 'border-grid-grey bg-nc-black/50 text-glitch-white/80 hover:border-hologram-blue/60'
                          )}
                        >
                          <Icon size={20} />
                          <span className="font-rajdhani font-bold uppercase text-sm leading-tight">
                            {option.label}
                          </span>
                          <span className="font-share-tech text-[10px] opacity-75 leading-tight">
                            {option.sublabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Connection Type */}
                <div>
                  <label className="block text-xs font-share-tech uppercase tracking-widest text-hologram-blue mb-2">
                    02 // Connection Link *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        { value: 'CELLULAR', label: 'Cellular', icon: Signal },
                        { value: 'WIFI', label: 'WiFi', icon: Wifi },
                      ] as const
                    ).map((item) => {
                      const selected = connectionType === item.value;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setConnectionType(item.value)}
                          aria-pressed={selected}
                          className={cn(
                            'flex items-center justify-center gap-2 py-2.5 px-4 border font-rajdhani font-bold uppercase tracking-wider transition-all cursor-pointer',
                            selected
                              ? 'border-hologram-blue bg-hologram-blue/20 text-hologram-blue shadow-[0_0_12px_rgba(0,240,255,0.25)]'
                              : 'border-grid-grey bg-nc-black/50 text-glitch-white/75 hover:border-hologram-blue/50'
                          )}
                        >
                          <Icon size={16} />
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Carrier / SSID */}
                <div>
                  <label
                    htmlFor="carrier-input"
                    className="block text-xs font-share-tech uppercase tracking-widest text-hologram-blue mb-2"
                  >
                    03 // Carrier or Network (Optional)
                  </label>
                  <input
                    id="carrier-input"
                    type="text"
                    maxLength={64}
                    value={carrierName}
                    onChange={(e) => setCarrierName(e.target.value)}
                    placeholder="e.g. Jio, Airtel, Cafe_WiFi"
                    className="w-full bg-nc-black/80 border border-grid-grey focus:border-hologram-blue px-3 py-2 text-sm font-share-tech text-glitch-white placeholder:text-glitch-white/35 focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {QUICK_CARRIERS.map((carrier) => (
                      <button
                        key={carrier}
                        type="button"
                        onClick={() => setCarrierName(carrier)}
                        className="text-[11px] font-share-tech px-2 py-0.5 border border-grid-grey hover:border-cyber-yellow hover:text-cyber-yellow text-glitch-white/70 transition-colors cursor-pointer"
                      >
                        {carrier}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Optional Note */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label
                      htmlFor="note-input"
                      className="text-xs font-share-tech uppercase tracking-widest text-hologram-blue"
                    >
                      04 // Field Note (Optional)
                    </label>
                    <span className="text-[11px] font-share-tech text-glitch-white/50">
                      {note.length}/280
                    </span>
                  </div>
                  <textarea
                    id="note-input"
                    rows={2}
                    maxLength={280}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Basement level, WiFi requires captive portal..."
                    className="w-full bg-nc-black/80 border border-grid-grey focus:border-hologram-blue px-3 py-2 text-sm font-barlow text-glitch-white placeholder:text-glitch-white/35 focus:outline-none resize-none"
                  />
                </div>

                {/* Cooldown Banner */}
                {cooldownSeconds > 0 && !successMessage && (
                  <div
                    role="status"
                    className="flex items-center justify-between border border-cyber-yellow/60 bg-cyber-yellow/10 px-3 py-2 text-xs font-share-tech text-cyber-yellow"
                  >
                    <span>RATE LIMIT COOLDOWN ACTIVE</span>
                    <span>WAIT {cooldownSeconds}s</span>
                  </div>
                )}

                {/* Feedback Messages */}
                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 border border-trauma-red bg-trauma-red/15 p-3 text-xs font-share-tech text-trauma-red"
                  >
                    <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {successMessage && (
                  <div
                    role="status"
                    className="flex items-start gap-2 border border-scanning-green bg-scanning-green/15 p-3 text-xs font-share-tech text-scanning-green"
                  >
                    <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                    <span>{successMessage}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    disabled={submitting}
                    className="sm:w-1/3 py-3 px-4 border border-grid-grey hover:border-hologram-blue text-glitch-white font-rajdhani font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <ChippedButton
                    type="submit"
                    loading={submitting}
                    disabled={activeLat === null || activeLng === null || cooldownSeconds > 0}
                    className="sm:w-2/3"
                  >
                    {cooldownSeconds > 0 ? `Cooldown (${cooldownSeconds}s)` : 'Transmit Report'}
                  </ChippedButton>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ReportModal;
