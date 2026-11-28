export function formatBytes(bytes) {
  if (bytes === null || bytes === undefined || bytes === '' || Number.isNaN(Number(bytes))) {
    return '--';
  }
  const num = Number(bytes);
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  if (num < 1024 * 1024 * 1024) return `${(num / (1024 * 1024)).toFixed(1)} MB`;
  return `${(num / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function formatTimestamp(ts) {
  if (!ts) return 'Unknown date';
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleString();
}
