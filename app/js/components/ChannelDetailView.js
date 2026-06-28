import { renderChannelComparisonChart } from "./ChannelComparisonChart.js";
import { renderChannelComparisonTable } from "./ChannelComparisonTable.js";
import { metricLabel, runLabel } from "../format.js";

export function renderChannelDetailView({
  summaryMetric,
  metric,
  runIds,
  clickedRunId,
  runsById,
  availableMetrics,
  rows,
  sortMode,
  topN,
  search,
  messages,
}) {
  return `
    <main class="page-shell">
      <header class="topbar">
        <div>
          <a class="back-link" href="#/summary">Back to summary</a>
          <h1>PGCD Channel Metric Detail</h1>
          <p>${summaryMetric || "-"} -> ${metric}</p>
        </div>
        <div class="topbar-actions">
          <button id="refreshButton" class="button">Refresh</button>
          <button id="diagnosticsButton" class="button secondary">Diagnostics</button>
        </div>
      </header>
      <section class="detail-summary">
        <div>
          <span>Selected runs</span>
          <strong>${runIds.length}</strong>
        </div>
        <div class="chips">
          ${runIds
            .map((runId) => {
              const run = runsById.get(runId);
              return `<span class="chip ${runId === clickedRunId ? "is-primary" : ""}">${run ? runLabel(run) : runId}</span>`;
            })
            .join("")}
        </div>
      </section>
      ${
        messages.length
          ? `<section class="notice">${messages.map((message) => `<p>${message}</p>`).join("")}</section>`
          : ""
      }
      <section class="toolbar" aria-label="Channel controls">
        <label>
          <span>Metric</span>
          <select id="detailMetric">
            ${availableMetrics
              .map((item) => `<option value="${item}" ${item === metric ? "selected" : ""}>${metricLabel(item)}</option>`)
              .join("")}
          </select>
        </label>
        <label class="search-field">
          <span>Channel search</span>
          <input id="channelSearch" type="search" value="${escapeAttr(search)}" placeholder="channel name">
        </label>
        <label>
          <span>Sort by</span>
          <select id="sortMode">
            ${sortOptions()
              .map((option) => `<option value="${option.value}" ${sortMode === option.value ? "selected" : ""}>${option.label}</option>`)
              .join("")}
          </select>
        </label>
        <label>
          <span>Top N</span>
          <input id="topN" type="number" min="1" max="500" value="${topN}">
        </label>
      </section>
      <section class="panel">
        <div class="section-head">
          <h2>${metricLabel(metric)}</h2>
          <span>${rows.length} channels</span>
        </div>
        ${renderChannelComparisonChart(rows.slice(0, topN), runIds, runsById)}
        ${renderChannelComparisonTable(rows.slice(0, topN), runIds, runsById)}
      </section>
    </main>
  `;
}

function sortOptions() {
  return [
    { value: "clicked-desc", label: "Clicked run value descending" },
    { value: "clicked-asc", label: "Clicked run value ascending" },
    { value: "channel-asc", label: "Channel name ascending" },
    { value: "avg-desc", label: "Average descending" },
    { value: "avg-asc", label: "Average ascending" },
    { value: "delta-desc", label: "Delta descending" },
    { value: "delta-asc", label: "Delta ascending" },
  ];
}

function escapeAttr(value) {
  return String(value || "").replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}
