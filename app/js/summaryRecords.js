import { SUMMARY_CHANNEL } from "./config.js";
import { loadCsv } from "./csvLoader.js";

export async function loadSummaryRecords(runs) {
  const records = [];
  const skippedRows = [];
  const failedFiles = [];

  await Promise.all(
    runs
      .filter((run) => run.summaryFile)
      .map(async (run) => {
        try {
          const result = await loadCsv(run.summaryFile.filePath);
          result.records
            .filter((record) => record.channel === SUMMARY_CHANNEL)
            .forEach((record) => {
              records.push({
                ...record,
                runId: run.runId,
                step: run.step,
                version: run.version,
                rawDate: run.rawDate,
                date: run.date,
                fileName: run.summaryFile.fileName,
              });
            });
          skippedRows.push(
            ...result.skippedRows.map((row) => ({ ...row, fileName: run.summaryFile.fileName })),
          );
        } catch (error) {
          failedFiles.push({ fileName: run.summaryFile.fileName, reason: error.message });
        }
      }),
  );

  return { records, skippedRows, failedFiles };
}

export function groupSummaryByMetric(records) {
  const byMetric = new Map();
  records.forEach((record) => {
    if (!byMetric.has(record.metric)) byMetric.set(record.metric, []);
    byMetric.get(record.metric).push(record);
  });

  return [...byMetric.entries()]
    .map(([metric, metricRecords]) => ({
      metric,
      records: metricRecords.sort(
        (a, b) => a.date.localeCompare(b.date) || a.step.localeCompare(b.step) || a.version.localeCompare(b.version),
      ),
    }))
    .sort((a, b) => a.metric.localeCompare(b.metric));
}
