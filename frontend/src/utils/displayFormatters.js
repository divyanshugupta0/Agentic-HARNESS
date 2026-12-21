export function formatExecutionStep(step) {
  if (typeof step === 'string') return step;
  if (step && typeof step === 'object') {
    const label = typeof step.label === 'string' ? step.label.trim() : '';
    const detail = typeof step.detail === 'string' ? step.detail.trim() : '';
    if (label && detail) return `${label}: ${detail}`;
    if (label || detail) return label || detail;
    return JSON.stringify(step);
  }
  return step == null ? '' : String(step);
}

export function formatDisplayValue(value) {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(formatDisplayValue).join(', ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}
