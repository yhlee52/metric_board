import { metricLabel } from "../format.js";

export function renderMetricTabs(activeTab, counts) {
  return `
    <div class="tabs" role="tablist" aria-label="Metric groups">
      ${["prior", "sample", "micro"]
        .map(
          (tab) => `
            <button class="tab ${activeTab === tab ? "is-active" : ""}" data-action="tab" data-tab="${tab}">
              ${metricLabel(tab)}
              <span>${counts[tab] || 0}</span>
            </button>
          `,
        )
        .join("")}
    </div>
  `;
}
