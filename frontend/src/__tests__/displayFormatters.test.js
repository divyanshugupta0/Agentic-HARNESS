import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDisplayValue, formatExecutionStep } from '../utils/displayFormatters.js';

test('formats structured execution steps for chat and PiP labels', () => {
  assert.equal(
    formatExecutionStep({
      label: 'Fallback -> Provider',
      detail: 'model-name',
      status: 'completed'
    }),
    'Fallback -> Provider: model-name'
  );
  assert.equal(formatExecutionStep('fsTool.listDirectory ok'), 'fsTool.listDirectory ok');
});

test('formats structured question answers as readable JSON instead of object coercion', () => {
  assert.equal(formatDisplayValue({ choice: 'yes' }), '{"choice":"yes"}');
  assert.equal(formatDisplayValue(['yes', { choice: 'no' }]), 'yes, {"choice":"no"}');
});
