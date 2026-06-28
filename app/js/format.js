export function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return "-";
  const absolute = Math.abs(value);
  if (absolute !== 0 && absolute < 0.001) return value.toExponential(2);
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 }).format(value);
}

export function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export function runLabel(run) {
  return `${run.version} / ${run.date}`;
}

export function metricLabel(metric) {
  return metric.replaceAll("_", " ");
}

export function average(values) {
  const numeric = values.filter((value) => Number.isFinite(value));
  if (!numeric.length) return null;
  return numeric.reduce((sum, value) => sum + value, 0) / numeric.length;
}
