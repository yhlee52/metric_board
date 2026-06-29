import { loadCsv } from "./csvLoader.js";

export async function loadChannelRecordsForRuns(runs) {
  const records = [];
  const skippedRows = [];
  const failedFiles = [];
  const missingFiles = [];

  await Promise.all(
    runs.map(async (run) => {
      if (!run.channelFile) {
        missingFiles.push({ runId: run.runId, reason: "No channel file found for selected run." });
        return;
      }

      try {
        const result = await loadCsv(run.channelFile.filePath);
        result.records.forEach((record) => {
          records.push({
            ...record,
            runId: run.runId,
            step: run.step,
            version: run.version,
            rawDate: run.rawDate,
            date: run.date,
            fileName: run.channelFile.fileName,
          });
        });
        skippedRows.push(...result.skippedRows.map((row) => ({ ...row, fileName: run.channelFile.fileName })));
      } catch (error) {
        failedFiles.push({ fileName: run.channelFile.fileName, reason: error.message });
      }
    }),
  );

  return { records, skippedRows, failedFiles, missingFiles };
}
