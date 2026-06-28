import { average, formatNumber, runLabel } from "../format.js";

export function renderChannelComparisonTable(rows, runIds, runsById) {
  return `
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Channel</th>
            ${runIds.map((runId) => `<th>${runsById.has(runId) ? runLabel(runsById.get(runId)) : runId}</th>`).join("")}
            <th>Average</th>
            <th>Delta</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map((row) => {
              const values = runIds.map((runId) => row.valuesByRunId[runId]);
              const delta =
                Number.isFinite(values.at(-1)) && Number.isFinite(values[0]) ? values.at(-1) - values[0] : null;
              return `
                <tr>
                  <td>${row.channel}</td>
                  ${values.map((value) => `<td class="num">${formatNumber(value)}</td>`).join("")}
                  <td class="num">${formatNumber(average(values))}</td>
                  <td class="num">${formatNumber(delta)}</td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}
