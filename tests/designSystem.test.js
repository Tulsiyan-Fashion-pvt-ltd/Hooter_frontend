// tests/designSystem.test.js
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getStatusVariant } from '../src/shared/design-system/statusUtils.js';

describe('Design System: StatusBadge getStatusVariant Mapping', () => {
  it('correctly maps success statuses', () => {
    assert.equal(getStatusVariant('Active'), 'success');
    assert.equal(getStatusVariant('Completed'), 'success');
    assert.equal(getStatusVariant('Approved'), 'success');
    assert.equal(getStatusVariant('Delivered'), 'success');
    assert.equal(getStatusVariant('Settled'), 'success');
    assert.equal(getStatusVariant('on time'), 'success');
    assert.equal(getStatusVariant('On track'), 'success');
    assert.equal(getStatusVariant('Healthy'), 'success');
    assert.equal(getStatusVariant('qc_pass'), 'success');
    assert.equal(getStatusVariant('in-stock'), 'success');
  });

  it('correctly maps warning statuses', () => {
    assert.equal(getStatusVariant('Processing'), 'warning');
    assert.equal(getStatusVariant('Pending'), 'warning');
    assert.equal(getStatusVariant('Pending QC'), 'warning');
    assert.equal(getStatusVariant('QC in progress'), 'warning');
    assert.equal(getStatusVariant('Partial'), 'warning');
    assert.equal(getStatusVariant('In Transit'), 'warning');
    assert.equal(getStatusVariant('Ready to ship'), 'warning');
    assert.equal(getStatusVariant('Delayed'), 'warning');
    assert.equal(getStatusVariant('On Hold'), 'warning');
    assert.equal(getStatusVariant('Watch'), 'warning');
    assert.equal(getStatusVariant('COD pending'), 'warning');
    assert.equal(getStatusVariant('needs_attention'), 'warning');
  });

  it('correctly maps danger statuses', () => {
    assert.equal(getStatusVariant('QC Error'), 'danger');
    assert.equal(getStatusVariant('SLA Breached'), 'danger');
    assert.equal(getStatusVariant('Exception'), 'danger');
    assert.equal(getStatusVariant('Cancelled'), 'danger');
    assert.equal(getStatusVariant('Returned'), 'danger');
    assert.equal(getStatusVariant('Rejected'), 'danger');
    assert.equal(getStatusVariant('At risk'), 'danger');
    assert.equal(getStatusVariant('out_of_stock'), 'danger');
    assert.equal(getStatusVariant('Action required'), 'danger');
  });

  it('correctly maps info statuses', () => {
    assert.equal(getStatusVariant('Shipped'), 'info');
    assert.equal(getStatusVariant('Out for Delivery'), 'info');
    assert.equal(getStatusVariant('Prepaid'), 'info');
    assert.equal(getStatusVariant('Overstock'), 'info');
    assert.equal(getStatusVariant('Standard'), 'info');
  });

  it('correctly maps purple statuses (RTO)', () => {
    assert.equal(getStatusVariant('RTO Delivered'), 'purple');
    assert.equal(getStatusVariant('RTO In Transit'), 'purple');
  });

  it('falls back to neutral for unknown or null statuses', () => {
    assert.equal(getStatusVariant('Draft'), 'neutral');
    assert.equal(getStatusVariant('Paused'), 'neutral');
    assert.equal(getStatusVariant(''), 'neutral');
    assert.equal(getStatusVariant(null), 'neutral');
    assert.equal(getStatusVariant(undefined), 'neutral');
  });
});
