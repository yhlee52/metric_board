import { makeRunId } from "./fileName.js";

export function buildRuns(files) {
  const byRunId = new Map();

  files.forEach((file) => {
    const runId = makeRunId(file.version, file.date);
    if (!byRunId.has(runId)) {
      byRunId.set(runId, {
        runId,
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
    return b.version.localeCompare(a.version);
  });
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
    if (filters.version && run.version !== filters.version) return false;
    if (filters.startDate && run.date < filters.startDate) return false;
    if (filters.endDate && run.date > filters.endDate) return false;
    if (filters.runIds?.length && !filters.runIds.includes(run.runId)) return false;
    return true;
  });
}
