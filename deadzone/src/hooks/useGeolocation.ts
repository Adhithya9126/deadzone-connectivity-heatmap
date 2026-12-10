import { useState, useEffect, useRef, useCallback } from 'react';

export interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  heading: number | null;
  speed: number | null;
  timestamp: number | null;
  error: GeolocationPositionError | null;
  loading: boolean;
  refresh: () => void;
}

const DEFAULT_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 10000,
  maximumAge: 30000,
};

function createUnsupportedError(): GeolocationPositionError {
  return {
    code: 0,
    message: 'Geolocation is not supported by this browser',
    PERMISSION_DENIED: 1,
    POSITION_UNAVAILABLE: 2,
    TIMEOUT: 3,
  } as GeolocationPositionError;
}

export const useGeolocation = (options: PositionOptions = DEFAULT_OPTIONS): GeolocationState => {
  const enableHighAccuracy = options.enableHighAccuracy ?? true;
  const timeout = options.timeout ?? 10000;
  const maximumAge = options.maximumAge ?? 30000;

  const isSupported = typeof navigator !== 'undefined' && Boolean(navigator.geolocation);

  const [state, setState] = useState<Omit<GeolocationState, 'refresh'>>(() => ({
    latitude: null,
    longitude: null,
    accuracy: null,
    heading: null,
    speed: null,
    timestamp: null,
    error: isSupported ? null : createUnsupportedError(),
    loading: isSupported,
  }));

  const watchId = useRef<number | null>(null);

  const successHandler = useCallback((position: GeolocationPosition) => {
    setState({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
      heading: position.coords.heading,
      speed: position.coords.speed,
      timestamp: position.timestamp,
      error: null,
      loading: false,
    });
  }, []);

  const errorHandler = useCallback((error: GeolocationPositionError) => {
    setState((prev) => ({ ...prev, loading: false, error }));
  }, []);

  const refresh = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    navigator.geolocation.getCurrentPosition(successHandler, errorHandler, {
      enableHighAccuracy,
      timeout,
      maximumAge,
    });
  }, [enableHighAccuracy, timeout, maximumAge, successHandler, errorHandler]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return;
    }

    const posOptions: PositionOptions = { enableHighAccuracy, timeout, maximumAge };

    navigator.geolocation.getCurrentPosition(successHandler, errorHandler, posOptions);
    watchId.current = navigator.geolocation.watchPosition(successHandler, errorHandler, posOptions);

    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, [enableHighAccuracy, timeout, maximumAge, successHandler, errorHandler]);

  return { ...state, refresh };
};
