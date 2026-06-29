import { makeRunId } from "./fileName.js";

export function buildRuns(files) {
  const byRunId = new Map();

  files.forEach((file) => {
    const runId = makeRunId(file.step, file.version, file.date);
    if (!byRunId.has(runId)) {
      byRunId.set(runId, {
        runId,
        step: file.step,
        version: file.version,
        rawDate: file.rawDate,
        date: file.date,
        summaryFile: null,
        channelFile: null,
      });
    }

    const run = byRunId.get(runId);
    if (file.type === "summary") run.summaryFile = file;
    if (file.type === "channel") run.channelFile = file;
  });

  return [...byRunId.values()].sort((a, b) => {
    const dateOrder = b.date.localeCompare(a.date);
    if (dateOrder !== 0) return dateOrder;
    const stepOrder = a.step.localeCompare(b.step);
    if (stepOrder !== 0) return stepOrder;
    return b.version.localeCompare(a.version);
  });
}

export function getSteps(runs) {
  return [...new Set(runs.map((run) => run.step))].sort((a, b) => a.localeCompare(b));
}

export function getVersions(runs) {
  return [...new Set(runs.map((run) => run.version))].sort((a, b) => b.localeCompare(a));
}

export function getDateBounds(runs) {
  const dates = [...new Set(runs.map((run) => run.date))].sort();
  return { min: dates[0] || "", max: dates.at(-1) || "" };
}

export function filterRuns(runs, filters) {
  return runs.filter((run) => {
    if (!run.summaryFile) return false;
    if (filters.steps?.length && !filters.steps.includes(run.step)) return false;
    if (filters.versions?.length && !filters.versions.includes(run.version)) return false;
    if (filters.startDate && run.date < filters.startDate) return false;
    if (filters.endDate && run.date > filters.endDate) return false;
    if (filters.runIds?.length && !filters.runIds.includes(run.runId)) return false;
    return true;
  });
}
