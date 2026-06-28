export function renderDiagnosticsPanel(diagnostics) {
  const groups = [
    ["Skipped files", diagnostics.skippedFiles],
    ["Skipped rows", diagnostics.skippedRows],
    ["Failed files", diagnostics.failedFiles],
    ["Missing channel files", diagnostics.missingFiles],
    ["Incomplete runs", diagnostics.incompleteRuns],
  ];

  const total = groups.reduce((sum, [, items]) => sum + (items?.length || 0), 0);
  return `
    <dialog id="diagnosticsDialog" class="diagnostics-dialog">
      <form method="dialog">
        <div class="dialog-head">
          <h2>Diagnostics</h2>
          <button class="icon-button" value="close" aria-label="Close diagnostics">x</button>
        </div>
        <p class="muted">${total ? `${total} item(s) need attention.` : "No diagnostics to report."}</p>
        ${groups
          .map(
            ([title, items]) => `
              <section class="diagnostic-group">
                <h3>${title} <span>${items?.length || 0}</span></h3>
                ${
                  items?.length
                    ? `<ul>${items
                        .map(
                          (item) =>
                            `<li>${escapeHtml(item.fileName || item.runId || `row ${item.row}` || "item")} - ${escapeHtml(item.reason || "")}</li>`,
                        )
                        .join("")}</ul>`
                    : `<p class="muted">None</p>`
                }
              </section>
            `,
          )
          .join("")}
      </form>
    </dialog>
  `;
}

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
