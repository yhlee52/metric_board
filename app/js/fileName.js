import { DEFAULT_STEP, METRICS_BASE_PATH } from "./config.js";

const STEP_FILE_RE = /^([^_]+)_(.+)_(\d{8})_(summary|channel)\.csv$/;
const LEGACY_FILE_RE = /^(.+)_(\d{8})_(summary|channel)\.csv$/;

export function parseMetricFileName(fileName) {
  const match = fileName.match(STEP_FILE_RE);
  const legacyMatch = match ? null : fileName.match(LEGACY_FILE_RE);
  if (!match && !legacyMatch) return null;

  const [, step, version, rawDate, type] = match || [null, DEFAULT_STEP, legacyMatch[1], legacyMatch[2], legacyMatch[3]];
  const date = `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`;
  return {
    step,
    version,
    rawDate,
    date,
    type,
    fileName,
    filePath: `${METRICS_BASE_PATH}/${encodeURIComponent(fileName)}`,
  };
}

export function makeRunId(step, version, date) {
  return `${step}__${version}__${date}`;
}

export function parseRunId(runId) {
  const [step, version, date] = runId.split("__");
  return { step, version, date };
}
