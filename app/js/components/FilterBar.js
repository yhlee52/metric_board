import { renderRunSelector } from "./RunSelector.js";

export function renderFilterBar({ versions, runs, filters, bounds }) {
  return `
    <section class="toolbar" aria-label="Filters">
      <label>
        <span>Version</span>
        <select id="versionFilter">
          <option value="">All versions</option>
          ${versions.map((version) => `<option value="${version}" ${filters.version === version ? "selected" : ""}>${version}</option>`).join("")}
        </select>
      </label>
      <label>
        <span>Start date</span>
        <input id="startDateFilter" type="date" value="${filters.startDate || bounds.min || ""}">
      </label>
      <label>
        <span>End date</span>
        <input id="endDateFilter" type="date" value="${filters.endDate || bounds.max || ""}">
      </label>
      <label class="search-field">
        <span>Metric search</span>
        <input id="metricSearch" type="search" value="${escapeAttr(filters.search)}" placeholder="metric name">
      </label>
      <details class="run-selector" ${filters.runIds.length ? "open" : ""}>
        <summary>Runs ${filters.runIds.length ? `(${filters.runIds.length})` : ""}</summary>
        ${renderRunSelector(runs, filters.runIds)}
      </details>
    </section>
  `;
}

function escapeAttr(value) {
  return String(value || "").replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}
