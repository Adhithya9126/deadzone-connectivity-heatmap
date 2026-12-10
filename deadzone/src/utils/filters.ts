import type { SignalFilterState } from '../types';

export const DEFAULT_SIGNAL_FILTER: SignalFilterState = {
  quality: 'ALL',
  connectionType: 'ALL',
  timeRange: 'ALL',
  carrierQuery: '',
};

export function hasActiveSignalFilters(filter: SignalFilterState): boolean {
  return (
    filter.quality !== 'ALL' ||
    filter.connectionType !== 'ALL' ||
    (filter.timeRange ?? 'ALL') !== 'ALL' ||
    Boolean(filter.carrierQuery?.trim())
  );
}
