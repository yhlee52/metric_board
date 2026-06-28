import { average } from "./format.js";

export function pivotChannelRecords(records, metric, runIds) {
  const byChannel = new Map();

  records
    .filter((record) => record.metric === metric)
    .forEach((record) => {
      if (!byChannel.has(record.channel)) {
        byChannel.set(record.channel, {
          channel: record.channel,
          valuesByRunId: Object.fromEntries(runIds.map((runId) => [runId, null])),
        });
      }
      byChannel.get(record.channel).valuesByRunId[record.runId] = record.value;
    });

  return [...byChannel.values()];
}

export function sortPivotRows(rows, sortMode, clickedRunId, runIds) {
  const valueFor = (row, runId) => row.valuesByRunId[runId];
  const avgFor = (row) => average(Object.values(row.valuesByRunId)) ?? Number.NEGATIVE_INFINITY;
  const deltaFor = (row) => {
    const first = valueFor(row, runIds[0]);
    const last = valueFor(row, runIds.at(-1));
    if (!Number.isFinite(first) || !Number.isFinite(last)) return Number.NEGATIVE_INFINITY;
    return last - first;
  };

  return [...rows].sort((a, b) => {
    switch (sortMode) {
      case "channel-asc":
        return a.channel.localeCompare(b.channel);
      case "clicked-asc":
        return compareNullable(valueFor(a, clickedRunId), valueFor(b, clickedRunId), "asc");
      case "avg-desc":
        return compareNullable(avgFor(a), avgFor(b), "desc");
      case "avg-asc":
        return compareNullable(avgFor(a), avgFor(b), "asc");
      case "delta-desc":
        return compareNullable(deltaFor(a), deltaFor(b), "desc");
      case "delta-asc":
        return compareNullable(deltaFor(a), deltaFor(b), "asc");
      case "clicked-desc":
      default:
        return compareNullable(valueFor(a, clickedRunId), valueFor(b, clickedRunId), "desc");
    }
  });
}

function compareNullable(a, b, direction) {
  const av = Number.isFinite(a) ? a : direction === "desc" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;
  const bv = Number.isFinite(b) ? b : direction === "desc" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;
  return direction === "desc" ? bv - av : av - bv;
}
