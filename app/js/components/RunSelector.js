import { runLabel } from "../format.js";

export function renderRunSelector(runs, selectedRunIds) {
  return `
    <div class="run-list" role="group" aria-label="Run selector">
      ${runs
        .map(
          (run) => `
            <label class="run-option">
              <input type="checkbox" value="${run.runId}" ${selectedRunIds.includes(run.runId) ? "checked" : ""}>
              <span>${runLabel(run)}</span>
            </label>
          `,
        )
        .join("")}
    </div>
  `;
}
