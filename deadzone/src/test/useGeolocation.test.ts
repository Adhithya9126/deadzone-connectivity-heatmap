import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useGeolocation } from '../hooks/useGeolocation';

describe('useGeolocation', () => {
  const originalGeo = navigator.geolocation;

  afterEach(() => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: originalGeo,
    });
    vi.restoreAllMocks();
  });

  it('sets an error when geolocation is unsupported', () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: undefined,
    });

    const { result } = renderHook(() => useGeolocation());
    expect(result.current.loading).toBe(false);
    expect(result.current.latitude).toBeNull();
    expect(result.current.error?.message).toMatch(/not supported/i);
  });

  it('resolves coordinates, clears watch on unmount, and supports refresh', () => {
    const getCurrentPosition = vi.fn((success: PositionCallback) => {
      success({
        coords: {
          latitude: 11.0168,
          longitude: 76.9558,
          accuracy: 12,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
          toJSON: () => ({}),
        },
        timestamp: 1700000000000,
        toJSON: () => ({}),
      });
    });
    const watchPosition = vi.fn(() => 42);
    const clearWatch = vi.fn();

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition, watchPosition, clearWatch },
    });

    const { result, unmount } = renderHook(() => useGeolocation());
    expect(result.current.loading).toBe(false);
    expect(result.current.latitude).toBe(11.0168);
    expect(result.current.longitude).toBe(76.9558);

    act(() => {
      result.current.refresh();
    });
    expect(getCurrentPosition).toHaveBeenCalledTimes(2);

    unmount();
    expect(clearWatch).toHaveBeenCalledWith(42);
  });
});
