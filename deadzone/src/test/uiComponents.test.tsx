import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ChippedButton from '../components/ui/ChippedButton';
import GlassCard from '../components/ui/GlassCard';
import ToastBanner from '../components/ui/ToastBanner';

describe('ChippedButton', () => {
  it('renders children and handles clicks', () => {
    const onClick = vi.fn();
    render(<ChippedButton onClick={onClick}>Scan Grid</ChippedButton>);
    const btn = screen.getByRole('button', { name: /Scan Grid/i });
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('shows processing state and disables interaction when loading', () => {
    render(<ChippedButton loading>Scan Grid</ChippedButton>);
    const btn = screen.getByRole('button', { name: /PROCESSING/i });
    expect(btn).toBeDisabled();
  });

  it('preserves clipPath while merging custom style props', () => {
    render(
      <ChippedButton variant="secondary" style={{ width: '200px' }}>
        Sync
      </ChippedButton>
    );
    const btn = screen.getByRole('button', { name: /Sync/i });
    expect(btn.style.width).toBe('200px');
    expect(btn.style.clipPath).toContain('polygon');
  });
});

describe('GlassCard', () => {
  it('renders child content inside the HUD frame', () => {
    render(
      <GlassCard data-testid="hud-card">
        <span>TELEMETRY READY</span>
      </GlassCard>
    );
    expect(screen.getByTestId('hud-card')).toBeInTheDocument();
    expect(screen.getByText('TELEMETRY READY')).toBeInTheDocument();
  });
});

describe('ToastBanner', () => {
  it('renders notification text and triggers onDismiss', () => {
    const onDismiss = vi.fn();
    render(
      <ToastBanner
        toast={{ id: 1, message: 'Synced 2 offline reports', variant: 'success' }}
        onDismiss={onDismiss}
      />
    );
    expect(screen.getByText('Synced 2 offline reports')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Dismiss notification/i }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
