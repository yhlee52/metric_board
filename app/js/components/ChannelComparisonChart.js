import { average, formatNumber } from "../format.js";

export function renderChannelComparisonChart(rows, runIds, runsById) {
  const visibleRows = rows.slice(0, 20);
  if (!visibleRows.length) return `<div class="empty">No channel values for this metric.</div>`;

  const width = 760;
  const rowH = 34;
  const height = Math.max(170, 46 + visibleRows.length * rowH);
  const labelW = 150;
  const plotW = width - labelW - 28;
  const values = visibleRows.flatMap((row) => Object.values(row.valuesByRunId)).filter(Number.isFinite);
  const max = Math.max(...values, 0);
  const scale = max ? plotW / max : 1;
  const palette = ["#2563eb", "#0f766e", "#b45309", "#be123c", "#6d28d9"];

  return `
    <div class="chart-wrap">
      <svg class="channel-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Channel comparison chart">
        ${visibleRows
          .map((row, rowIndex) => {
            const y = 28 + rowIndex * rowH;
            if (runIds.length === 1) {
              const value = row.valuesByRunId[runIds[0]];
              const barW = Number.isFinite(value) ? value * scale : 0;
              return `
                <text x="8" y="${y + 16}" class="channel-label">${row.channel}</text>
                <rect x="${labelW}" y="${y}" width="${barW}" height="20" rx="3" class="channel-bar"></rect>
                <text x="${labelW + barW + 8}" y="${y + 15}" class="bar-value">${formatNumber(value)}</text>
              `;
            }

            const rowValues = runIds.map((runId) => row.valuesByRunId[runId]).filter(Number.isFinite);
            const avg = average(rowValues) ?? 0;
            const xBase = labelW + avg * scale;
            return `
              <text x="8" y="${y + 16}" class="channel-label">${row.channel}</text>
              <line x1="${labelW}" y1="${y + 10}" x2="${labelW + plotW}" y2="${y + 10}" class="grid-line"></line>
              ${runIds
                .map((runId, runIndex) => {
                  const value = row.valuesByRunId[runId];
                  if (!Number.isFinite(value)) return "";
                  const run = runsById.get(runId);
                  return `
                    <circle cx="${labelW + value * scale}" cy="${y + 10}" r="5"
                      fill="${palette[runIndex % palette.length]}">
                      <title>${row.channel}
${run?.version || runId} ${run?.date || ""}
value: ${formatNumber(value)}</title>
                    </circle>
                  `;
                })
                .join("")}
              <rect x="${xBase - 1}" y="${y + 2}" width="2" height="16" class="avg-marker"></rect>
            `;
          })
          .join("")}
      </svg>
    </div>
  `;
}
