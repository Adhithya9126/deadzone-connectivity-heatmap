import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('../services/supabase', () => ({
  isSupabaseConfigured: false,
  supabase: {
    from: vi.fn(),
  },
}));

import ReportModal from '../components/map/ReportModal';
import { signalService } from '../services/signalService';

describe('ReportModal', () => {
  beforeEach(() => {
    signalService.resetRateLimit();
  });
  it('renders nothing when closed', () => {
    render(
      <ReportModal
        isOpen={false}
        onClose={vi.fn()}
        latitude={35.6762}
        longitude={139.6503}
        geoLoading={false}
        geoError={null}
      />
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('submits a report with GPS coordinates and shows confirmation', async () => {
    const onClose = vi.fn();
    render(
      <ReportModal
        isOpen={true}
        onClose={onClose}
        latitude={35.6762}
        longitude={139.6503}
        geoLoading={false}
        geoError={null}
      />
    );

    expect(screen.getByText(/GPS LOCK ACQUIRED/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^WiFi$/i }));
    fireEvent.change(screen.getByLabelText(/Carrier or Network/i), {
      target: { value: 'Campus_5G' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Transmit Report/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toBeInTheDocument();
    });
  });

  it('allows map-center fallback when GPS is unavailable', () => {
    render(
      <ReportModal
        isOpen={true}
        onClose={vi.fn()}
        latitude={null}
        longitude={null}
        geoLoading={false}
        geoError={null}
        fallbackCenter={{ latitude: 11.0168, longitude: 76.9558 }}
      />
    );

    const submitBtn = screen.getByRole('button', { name: /Transmit Report/i });
    expect(submitBtn).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox'));
    expect(submitBtn).not.toBeDisabled();
  });

  it('displays active cooldown banner and disables submission during rate limit', async () => {
    await signalService.submitReport({
      location: { lat: 35.6762, lng: 139.6503 },
      signal_quality: 'FAST',
      connection_type: 'WIFI',
      timestamp: Date.now(),
    });

    render(
      <ReportModal
        isOpen={true}
        onClose={vi.fn()}
        latitude={35.6762}
        longitude={139.6503}
        geoLoading={false}
        geoError={null}
      />
    );

    expect(screen.getByText(/RATE LIMIT COOLDOWN ACTIVE/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cooldown/i })).toBeDisabled();
  });
});
