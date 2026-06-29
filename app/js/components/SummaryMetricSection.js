import { formatNumber, metricLabel, runLabel } from "../format.js";
import { renderMetricChart } from "./MetricChart.js";

export function renderSummaryMetricSection(group, runsById) {
  const latest = [...group.records].sort(
    (a, b) => b.date.localeCompare(a.date) || b.step.localeCompare(a.step) || b.version.localeCompare(a.version),
  )[0];
  const best = [...group.records].sort((a, b) => a.value - b.value)[0];
  return `
    <article class="metric-section">
      <div class="metric-heading">
        <div>
          <h2>${metricLabel(group.metric)}</h2>
          <p>${group.metric}</p>
        </div>
        <div class="metric-stats">
          ${renderStat("Latest", latest, runsById)}
          ${renderStat("Best", best, runsById)}
        </div>
      </div>
      ${renderMetricChart(group.metric, group.records, runsById)}
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Step</th>
              <th>Version</th>
              <th>Run</th>
              <th>Date</th>
              <th>Value</th>
              <th>File</th>
            </tr>
          </thead>
          <tbody>
            ${group.records
              .map((record) => {
                const run = runsById.get(record.runId);
                return `
                  <tr>
                    <td>${run?.step || record.step}</td>
                    <td>${run?.version || record.version}</td>
                    <td>${run ? runLabel(run) : record.runId}</td>
                    <td>${record.date}</td>
                    <td class="num">${formatNumber(record.value)}</td>
                    <td>${record.fileName}</td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </article>
  `;
}

function renderStat(label, record, runsById) {
  const run = record ? runsById.get(record.runId) : null;
  return `
    <div class="metric-stat">
      <span>${label}</span>
      <strong>${formatNumber(record?.value)}</strong>
      <small>${run ? runLabel(run) : "-"}</small>
    </div>
  `;
}
