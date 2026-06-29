import { renderRunSelector } from "./RunSelector.js";

export function renderFilterBar({ steps, versions, runs, filters, bounds, openFilterId = "" }) {
  return `
    <section class="toolbar" aria-label="Filters">
      ${renderMultiSelect({
        id: "stepFilter",
        label: "Step",
        allLabel: "All steps",
        options: steps,
        selected: filters.steps,
        open: openFilterId === "stepFilter",
      })}
      ${renderMultiSelect({
        id: "versionFilter",
        label: "Version",
        allLabel: "All versions",
        options: versions,
        selected: filters.versions,
        className: "version-filter",
        open: openFilterId === "versionFilter",
      })}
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
      <details class="run-selector compare-selector ${filters.runIds.length ? "has-selection" : ""}" ${filters.runIds.length || openFilterId === "runSelector" ? "open" : ""}>
        <summary>
          <span>Compare runs</span>
          <strong>${filters.runIds.length ? `${filters.runIds.length} selected` : "Select runs"}</strong>
        </summary>
        ${renderRunSelector(runs, filters.runIds)}
      </details>
    </section>
  `;
}

function renderMultiSelect({ id, label, allLabel, options, selected, className = "", open = false }) {
  const selectedSet = new Set(selected || []);
  const summary = selectedSet.size ? `${label} (${selectedSet.size})` : allLabel;
  return `
    <details class="select-popover ${className}" ${open ? "open" : ""}>
      <summary>
        <span>${label}</span>
        <strong>${escapeHtml(summary)}</strong>
      </summary>
      <div class="check-list" id="${id}">
        <label class="check-option is-all">
          <input type="checkbox" data-select-all="true" ${selectedSet.size ? "" : "checked"}>
          <span>${escapeHtml(allLabel)}</span>
        </label>
        ${options
          .map(
            (option) => `
              <label class="check-option">
                <input type="checkbox" value="${escapeAttr(option)}" ${selectedSet.has(option) ? "checked" : ""}>
                <span>${escapeHtml(option)}</span>
              </label>
            `,
          )
          .join("")}
      </div>
    </details>
  `;
}

function escapeAttr(value) {
  return String(value || "").replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function escapeHtml(value) {
  return escapeAttr(value).replaceAll(">", "&gt;");
}
