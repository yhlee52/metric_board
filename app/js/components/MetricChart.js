import { formatNumber, runLabel } from "../format.js";

export function renderMetricChart(metric, records, runsById) {
  if (!records.length) return `<div class="empty">No records for ${metric}.</div>`;

  const width = Math.max(760, records.length * 116 + 96);
  const height = 278;
  const pad = { top: 24, right: 28, bottom: 92, left: 62 };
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
  const bestValue = Math.min(...values);
  const bestY = pad.top + plotH - ((bestValue - min) / span) * plotH;

  return `
    <div class="chart-wrap">
      <svg class="metric-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${metric} chart">
        <line x1="${pad.left}" y1="${pad.top + plotH}" x2="${width - pad.right}" y2="${pad.top + plotH}" class="axis"></line>
        <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${pad.top + plotH}" class="axis"></line>
        <line x1="${pad.left}" y1="${bestY}" x2="${width - pad.right}" y2="${bestY}" class="best-line"></line>
        <text x="${width - pad.right - 4}" y="${Math.max(pad.top + 12, bestY - 6)}" text-anchor="end" class="best-label">
          Best ${formatNumber(bestValue)}
        </text>
        <text x="8" y="${pad.top + 4}" class="axis-label">${formatNumber(max)}</text>
        <text x="8" y="${pad.top + plotH}" class="axis-label">${formatNumber(min)}</text>
        <polyline points="${line}" fill="none" class="chart-line"></polyline>
        ${points
          .map((point, index) => {
            const run = runsById.get(point.record.runId);
            const label = run ? runLabel(run) : point.record.runId;
            const tickParts = run ? [run.step, run.version, run.date] : [`Run ${index + 1}`];
            return `
              <g class="point-hit" tabindex="0" role="button"
                data-action="drilldown"
                data-metric="${escapeAttr(metric)}"
                data-run-id="${escapeAttr(point.record.runId)}">
                <circle cx="${point.x}" cy="${point.y}" r="6" class="chart-point"></circle>
                <title>${escapeHtml(metric)}
value: ${formatNumber(point.record.value)}
run: ${escapeHtml(label)}
file: ${escapeHtml(point.record.fileName)}</title>
                <text x="${point.x}" y="${height - 58}" text-anchor="middle" class="tick">
                  ${tickParts
                    .map((part, partIndex) => `<tspan x="${point.x}" dy="${partIndex === 0 ? 0 : 14}">${escapeHtml(part)}</tspan>`)
                    .join("")}
                </text>
              </g>
            `;
          })
          .join("")}
      </svg>
    </div>
  `;
}

function escapeAttr(value) {
  return String(value || "").replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function escapeHtml(value) {
  return escapeAttr(value).replaceAll(">", "&gt;");
}
