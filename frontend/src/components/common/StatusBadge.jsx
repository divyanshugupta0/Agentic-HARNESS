import React from 'react';

const STATUS_LABELS = {
  active: 'Active',
  idle: 'Idle',
  running: 'Running',
  completed: 'Completed',
  pending: 'Pending',
  queued: 'Queued',
  blocked: 'Blocked',
  cancelled: 'Cancelled',
  paused: 'Paused',
  stopped: 'Stopped'
};

/**
 * Reusable status badge pill with semantic dot indicator.
 * @param {{ status?: 'active' | 'idle' | 'running' | 'completed' | 'pending' | 'queued' | 'blocked' | 'cancelled' | 'paused' | 'stopped', label?: string }} props
 */
export function StatusBadge({ status = 'idle', label }) {
  const normalized = (status || 'idle').toLowerCase();
  const displayLabel = label || STATUS_LABELS[normalized] || normalized;

  return (
    <span className={`status-badge status-badge--${normalized}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      <span>{displayLabel}</span>
    </span>
  );
}
