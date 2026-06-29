import { DEFAULT_TOP_N } from "./config.js";
import { loadManifest } from "./manifest.js";
import { buildRuns, filterRuns, getDateBounds, getSteps, getVersions } from "./runs.js";
import { loadSummaryRecords, groupSummaryByMetric } from "./summaryRecords.js";
import { loadChannelRecordsForRuns } from "./channelRecords.js";
import { classifyMetric, isDefaultVisibleMetric, isPreferredSummaryMetric, toChannelMetricName } from "./metricClassifier.js";
import { pivotChannelRecords, sortPivotRows } from "./pivot.js";
import { appState, resetState } from "./state.js";
import { navigate, readRoute, readSummaryFilters, splitParam, writeSummaryFilters } from "./router.js";
import { formatDateTime } from "./format.js";
import { renderDiagnosticsPanel } from "./components/DiagnosticsPanel.js";
import { renderFilterBar } from "./components/FilterBar.js";
import { renderMetricTabs } from "./components/MetricTabs.js";
import { renderSummaryMetricSection } from "./components/SummaryMetricSection.js";
import { renderChannelDetailView } from "./components/ChannelDetailView.js";

const app = document.querySelector("#app");
let openSummaryFilterId = "";

window.addEventListener("hashchange", render);
boot();

async function boot() {
  renderLoading("Loading manifest and CSV files...");
  try {
    resetState();
    const manifestResult = await loadManifest();
    appState.manifest = manifestResult.manifest;
    appState.files = manifestResult.files;
    appState.diagnostics.skippedFiles.push(...manifestResult.diagnostics.skippedFiles);
    appState.runs = buildRuns(appState.files);
    appState.diagnostics.incompleteRuns = appState.runs
      .filter((run) => !run.summaryFile || !run.channelFile)
      .map((run) => ({
        runId: run.runId,
        reason: `${run.summaryFile ? "" : "missing summary"}${!run.summaryFile && !run.channelFile ? ", " : ""}${run.channelFile ? "" : "missing channel"}`,
      }));

    const summaryResult = await loadSummaryRecords(appState.runs);
    appState.summaryRecords = summaryResult.records;
    appState.diagnostics.skippedRows.push(...summaryResult.skippedRows);
    appState.diagnostics.failedFiles.push(...summaryResult.failedFiles);
    appState.loadedAt = new Date().toISOString();

    if (!window.location.hash) navigate("/summary");
    render();
  } catch (error) {
    renderError(error);
  }
}

async function render() {
  const route = readRoute();
  if (route.path === "/channel-detail") {
    await renderChannelDetail(route);
    return;
  }
  renderSummary(route);
}

function renderSummary(route) {
  const bounds = getDateBounds(appState.runs);
  const filters = readSummaryFilters(route, bounds);
  const steps = getSteps(appState.runs);
  const versions = getVersions(appState.runs);
  const runsById = new Map(appState.runs.map((run) => [run.runId, run]));
  const filteredRuns = filterRuns(appState.runs, filters);
  const visibleRuns = filters.runIds.length ? filteredRuns : filteredRuns.slice(0, 10);
  const visibleRunIds = new Set(visibleRuns.map((run) => run.runId));
  const selectedRecords = appState.summaryRecords.filter((record) => visibleRunIds.has(record.runId));

  const grouped = groupSummaryByMetric(selectedRecords).filter((group) => {
    if (classifyMetric(group.metric) !== filters.tab) return false;
    if (!isDefaultVisibleMetric(group.metric)) return false;
    if (!filters.allMetrics && !filters.search && !isPreferredSummaryMetric(group.metric)) return false;
    if (filters.search && !group.metric.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const counts = { prior: 0, sample: 0, micro: 0 };
  groupSummaryByMetric(selectedRecords).forEach((group) => {
    if (!isDefaultVisibleMetric(group.metric)) return;
    if (!filters.allMetrics && !filters.search && !isPreferredSummaryMetric(group.metric)) return;
    counts[classifyMetric(group.metric)] += 1;
  });
  const defaultMetricCount = groupSummaryByMetric(selectedRecords).filter(
    (group) => classifyMetric(group.metric) === filters.tab && isDefaultVisibleMetric(group.metric),
  ).length;

  app.innerHTML = `
    <main class="page-shell">
      ${renderHeader()}
      ${renderFilterBar({
        steps,
        versions,
        runs: appState.runs.filter((run) => run.summaryFile),
        filters,
        bounds,
        openFilterId: openSummaryFilterId,
      })}
      ${renderMetricTabs(filters.tab, counts)}
      ${renderMetricScopeControl(filters, grouped.length, defaultMetricCount)}
      ${
        grouped.length
          ? `<section class="metric-grid">${grouped.map((group) => renderSummaryMetricSection(group, runsById)).join("")}</section>`
          : `<section class="empty-state"><h2>No summary metrics found</h2><p>Check the manifest, filters, or selected runs.</p></section>`
      }
      ${renderDiagnosticsPanel(appState.diagnostics)}
    </main>
  `;

  bindSharedEvents();
  bindSummaryEvents(filters);
}

async function renderChannelDetail(route) {
  openSummaryFilterId = "";
  const params = route.params;
  const summaryMetric = params.get("summaryMetric") || "";
  const clickedRunId = params.get("clickedRunId") || splitParam(params.get("runIds"))[0] || "";
  const runIds = splitParam(params.get("runIds")).length ? splitParam(params.get("runIds")) : [clickedRunId].filter(Boolean);
  const runsById = new Map(appState.runs.map((run) => [run.runId, run]));
  const selectedRuns = runIds.map((runId) => runsById.get(runId)).filter(Boolean);
  const defaultMetric = toChannelMetricName(summaryMetric);
  const metric = params.get("metric") || defaultMetric;
  const sortMode = params.get("sort") || "clicked-desc";
  const topN = Number(params.get("topN")) || DEFAULT_TOP_N;
  const search = params.get("search") || "";

  renderLoading("Loading channel detail...");
  const channelResult = await loadChannelRecordsForRuns(selectedRuns);
  const diagnostics = { ...appState.diagnostics };
  diagnostics.skippedRows = [...diagnostics.skippedRows, ...channelResult.skippedRows];
  diagnostics.failedFiles = [...diagnostics.failedFiles, ...channelResult.failedFiles];
  diagnostics.missingFiles = [...diagnostics.missingFiles, ...channelResult.missingFiles];

  const availableMetrics = [...new Set(channelResult.records.map((record) => record.metric))].sort();
  const selectedMetric = availableMetrics.includes(metric) ? metric : availableMetrics[0] || metric;
  const pivotRows = pivotChannelRecords(channelResult.records, selectedMetric, runIds);
  const searchedRows = search
    ? pivotRows.filter((row) => row.channel.toLowerCase().includes(search.toLowerCase()))
    : pivotRows;
  const rows = sortPivotRows(searchedRows, sortMode, clickedRunId, runIds);
  const messages = channelResult.missingFiles.map((item) => item.reason);

  app.innerHTML = `
    ${renderChannelDetailView({
      summaryMetric,
      metric: selectedMetric,
      runIds,
      clickedRunId,
      runsById,
      availableMetrics,
      rows,
      sortMode,
      topN,
      search,
      messages,
    })}
    ${renderDiagnosticsPanel(diagnostics)}
  `;

  bindSharedEvents();
  bindDetailEvents({ summaryMetric, runIds, clickedRunId, metric: selectedMetric, sortMode, topN, search });
}

function renderHeader() {
  return `
    <header class="topbar">
      <div>
        <p class="eyebrow">Static CSV Explorer</p>
        <h1>PGCD Metrics Leaderboard</h1>
        <p>Manifest generated: ${formatDateTime(appState.manifest?.generatedAt)} - Last loaded: ${formatDateTime(appState.loadedAt)}</p>
      </div>
      <div class="topbar-actions">
        <button id="refreshButton" class="button">Refresh</button>
        <button id="diagnosticsButton" class="button secondary">Diagnostics</button>
      </div>
    </header>
  `;
}

function renderMetricScopeControl(filters, visibleCount, totalCount) {
  return `
    <section class="metric-scope">
      <div>
        <strong>${filters.allMetrics || filters.search ? "All matching metrics" : "Focused metrics"}</strong>
        <span>${visibleCount} / ${totalCount}</span>
      </div>
      <button class="button secondary" data-action="metric-scope" data-all-metrics="${filters.allMetrics ? "0" : "1"}">
        ${filters.allMetrics ? "Show focused" : "Expand metrics"}
      </button>
    </section>
  `;
}

function bindSharedEvents() {
  document.querySelector("#refreshButton")?.addEventListener("click", boot);
  document.querySelector("#diagnosticsButton")?.addEventListener("click", () => {
    document.querySelector("#diagnosticsDialog")?.showModal();
  });
}

function bindSummaryEvents(filters) {
  const update = (next, openFilterId = "") => {
    openSummaryFilterId = openFilterId;
    writeSummaryFilters({ ...filters, ...next });
  };
  document.querySelectorAll("[data-action='tab']").forEach((button) => {
    button.addEventListener("click", () => update({ tab: button.dataset.tab }));
  });
  document.querySelectorAll("[data-action='metric-scope']").forEach((button) => {
    button.addEventListener("click", () => update({ allMetrics: button.dataset.allMetrics === "1" }));
  });
  document.querySelectorAll("#stepFilter input").forEach((input) => {
    input.addEventListener("change", () => {
      const steps = getCheckedFilterValues("stepFilter", input);
      update({ steps, runIds: [] }, "stepFilter");
    });
  });
  document.querySelectorAll("#versionFilter input").forEach((input) => {
    input.addEventListener("change", () => {
      const versions = getCheckedFilterValues("versionFilter", input);
      update({ versions, runIds: [] }, "versionFilter");
    });
  });
  document.querySelector("#startDateFilter")?.addEventListener("change", (event) => update({ startDate: event.target.value, runIds: [] }));
  document.querySelector("#endDateFilter")?.addEventListener("change", (event) => update({ endDate: event.target.value, runIds: [] }));
  document.querySelector("#metricSearch")?.addEventListener("input", debounce((event) => update({ search: event.target.value }), 250));
  document.querySelectorAll(".run-option input").forEach((input) => {
    input.addEventListener("change", () => {
      const runIds = [...document.querySelectorAll(".run-option input:checked")].map((item) => item.value);
      update({ runIds }, "runSelector");
    });
  });
  document.querySelectorAll("[data-action='drilldown']").forEach((target) => {
    target.addEventListener("click", () => {
      const summaryMetric = target.dataset.metric;
      const clickedRunId = target.dataset.runId;
      navigate("/channel-detail", {
        summaryMetric,
        metric: toChannelMetricName(summaryMetric),
        runIds: filters.runIds.length ? filters.runIds : [clickedRunId],
        clickedRunId,
      });
    });
    target.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") target.click();
    });
  });
}

function getCheckedFilterValues(filterId, changedInput) {
  if (changedInput?.dataset.selectAll === "true") return [];
  return [...document.querySelectorAll(`#${filterId} input:not([data-select-all]):checked`)].map((item) => item.value);
}

function bindDetailEvents(context) {
  const update = (next) =>
    navigate("/channel-detail", {
      summaryMetric: context.summaryMetric,
      metric: context.metric,
      runIds: context.runIds,
      clickedRunId: context.clickedRunId,
      sort: context.sortMode,
      topN: context.topN,
      search: context.search,
      ...next,
    });

  document.querySelector("#detailMetric")?.addEventListener("change", (event) => update({ metric: event.target.value }));
  document.querySelector("#sortMode")?.addEventListener("change", (event) => update({ sort: event.target.value }));
  document.querySelector("#topN")?.addEventListener("change", (event) => update({ topN: event.target.value }));
  document.querySelector("#channelSearch")?.addEventListener("input", debounce((event) => update({ search: event.target.value }), 250));
}

function renderLoading(message) {
  app.innerHTML = `<main class="page-shell"><section class="empty-state"><h1>${message}</h1></section></main>`;
}

function renderError(error) {
  app.innerHTML = `
    <main class="page-shell">
      <section class="empty-state error">
        <h1>Unable to load PGCD metrics</h1>
        <p>${error.message}</p>
        <button id="refreshButton" class="button">Refresh</button>
      </section>
    </main>
  `;
  bindSharedEvents();
}

function debounce(fn, wait) {
  let timer = null;
  return (...args) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => fn(...args), wait);
  };
}
