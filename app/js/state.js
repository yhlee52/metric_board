export const appState = {
  loadedAt: null,
  manifest: null,
  files: [],
  runs: [],
  summaryRecords: [],
  diagnostics: {
    skippedFiles: [],
    skippedRows: [],
    failedFiles: [],
    missingFiles: [],
    incompleteRuns: [],
  },
};

export function resetState() {
  appState.loadedAt = null;
  appState.manifest = null;
  appState.files = [];
  appState.runs = [];
  appState.summaryRecords = [];
  appState.diagnostics = {
    skippedFiles: [],
    skippedRows: [],
    failedFiles: [],
    missingFiles: [],
    incompleteRuns: [],
  };
}
