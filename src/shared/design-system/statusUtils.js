/**
 * Maps known domain statuses to semantic color variants.
 *
 * @param {string} status - Business status string
 * @returns {'success' | 'warning' | 'danger' | 'info' | 'purple' | 'neutral'}
 */
export function getStatusVariant(status) {
  if (!status || typeof status !== 'string') return 'neutral';
  const s = status.toLowerCase().trim().replace(/[-_]/g, ' ');

  if (
    s === 'active' ||
    s === 'completed' ||
    s === 'approved' ||
    s === 'delivered' ||
    s === 'settled' ||
    s === 'on time' ||
    s === 'on track' ||
    s === 'qc pass' ||
    s === 'paid' ||
    s === 'connected' ||
    s === 'healthy' ||
    s === 'in stock'
  ) {
    return 'success';
  }

  if (
    s === 'processing' ||
    s === 'pending' ||
    s === 'pending qc' ||
    s === 'qc in progress' ||
    s === 'partial' ||
    s === 'in transit' ||
    s === 'ready to ship' ||
    s === 'delayed' ||
    s === 'on hold' ||
    s === 'watch' ||
    s === 'cod pending' ||
    s === 'needs attention' ||
    s === 'low stock' ||
    s === 'pending settlement' ||
    s === 'reconciliation pending'
  ) {
    return 'warning';
  }

  if (
    s === 'qc error' ||
    s === 'action required' ||
    s === 'sla breached' ||
    s === 'exception' ||
    s === 'cancelled' ||
    s === 'returned' ||
    s === 'rejected' ||
    s === 'at risk' ||
    s === 'out of stock' ||
    s === 'failed' ||
    s === 'mismatches' ||
    s === 'disconnected'
  ) {
    return 'danger';
  }

  if (
    s === 'shipped' ||
    s === 'out for delivery' ||
    s === 'prepaid' ||
    s === 'overstock' ||
    s === 'standard' ||
    s === 'express'
  ) {
    return 'info';
  }

  if (s.includes('rto')) {
    return 'purple';
  }

  return 'neutral';
}
