import { formatNumber, runLabel } from "../format.js";

export function renderMetricChart(metric, records, runsById) {
  if (!records.length) return `<div class="empty">No records for ${metric}.</div>`;

  const width = 720;
  const height = 220;
  const pad = { top: 20, right: 24, bottom: 54, left: 58 };
  const values = records.map((record) => record.value);
  const min = Math.min(0, ...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const step = records.length > 1 ? plotW / (records.length - 1) : 0;
  const points = records.map((record, index) => {
    const x = pad.left + (records.length > 1 ? index * step : plotW / 2);
    const y = pad.top + plotH - ((record.value - min) / span) * plotH;
    return { record, x, y };
  });
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");

  return `
    <div class="chart-wrap">
      <svg class="metric-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${metric} chart">
        <line x1="${pad.left}" y1="${pad.top + plotH}" x2="${width - pad.right}" y2="${pad.top + plotH}" class="axis"></line>
        <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + plotH}" class="axis"></line>
        <text x="8" y="${pad.top + 4}" class="axis-label">${formatNumber(max)}</text>
        <text x="8" y="${pad.top + plotH}" class="axis-label">${formatNumber(min)}</text>
        <polyline points="${line}" fill="none" class="chart-line"></polyline>
        ${points
          .map((point, index) => {
            const run = runsById.get(point.record.runId);
            const label = run ? runLabel(run) : point.record.runId;
            return `
              <g class="point-hit" tabindex="0" role="button"
                data-action="drilldown"
                data-metric="${metric}"
                data-run-id="${point.record.runId}">
                <circle cx="${point.x}" cy="${point.y}" r="6" class="chart-point"></circle>
                <title>${metric}
value: ${formatNumber(point.record.value)}
run: ${label}
file: ${point.record.fileName}</title>
                <text x="${point.x}" y="${height - 22}" text-anchor="middle" class="tick">${shortLabel(label, index)}</text>
              </g>
            `;
          })
          .join("")}
      </svg>
    </div>
  `;
}

function shortLabel(label, index) {
  const parts = label.split(" / ");
  return parts.length === 2 ? `${parts[0].replace("ver", "v")} ${parts[1].slice(5)}` : `Run ${index + 1}`;
}
