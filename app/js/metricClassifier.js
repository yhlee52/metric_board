import { PREFERRED_SUMMARY_METRICS } from "./config.js";

export function classifyMetric(metric) {
  if (metric.endsWith("micro")) return "micro";
  if (metric.startsWith("prior")) return "prior";
  if (metric.startsWith("sample")) return "sample";
  return "unknown";
}

export function getStatisticType(metric) {
  if (metric.endsWith("micro")) return "micro";
  if (metric.endsWith("_mean")) return "mean";
  if (metric.endsWith("_std")) return "std";
  return "unknown";
}

export function isDefaultVisibleMetric(metric) {
  const group = classifyMetric(metric);
  if (group === "micro") return true;
  if (group === "prior" || group === "sample") return metric.endsWith("_mean");
  return false;
}

export function isPreferredSummaryMetric(metric) {
  return PREFERRED_SUMMARY_METRICS.includes(metric);
}

export function toChannelMetricName(summaryMetric) {
  if (summaryMetric.endsWith("_mean")) return summaryMetric.slice(0, -"_mean".length);
  if (summaryMetric.endsWith("_std")) return summaryMetric.slice(0, -"_std".length);
  return summaryMetric;
}
