import { METRICS_BASE_PATH } from "./config.js";

const FILE_RE = /^(.+)_(\d{8})_(summary|channel)\.csv$/;

export function parseMetricFileName(fileName) {
  const match = fileName.match(FILE_RE);
  if (!match) return null;
  const [, version, rawDate, type] = match;
  const date = `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`;
  return {
    version,
    rawDate,
    date,
    type,
    fileName,
    filePath: `${METRICS_BASE_PATH}/${encodeURIComponent(fileName)}`,
  };
}

export function makeRunId(version, date) {
  return `${version}__${date}`;
}

export function parseRunId(runId) {
  const [version, date] = runId.split("__");
  return { version, date };
}
