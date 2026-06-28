export async function loadCsv(path) {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load ${path}: ${response.status}`);
  }
  return parseCsv(await response.text());
}

export function parseCsv(text) {
  const rows = parseRows(text);
  if (!rows.length) return { records: [], skippedRows: [{ row: 0, reason: "empty file" }] };

  const header = rows[0].map((name) => name.trim());
  const required = ["channel", "metric", "value"];
  const missing = required.filter((column) => !header.includes(column));
  if (missing.length) {
    return {
      records: [],
      skippedRows: [{ row: 1, reason: `missing required columns: ${missing.join(", ")}` }],
    };
  }

  const indexes = Object.fromEntries(required.map((column) => [column, header.indexOf(column)]));
  const records = [];
  const skippedRows = [];

  rows.slice(1).forEach((row, index) => {
    const rowNumber = index + 2;
    if (!row.length || row.every((cell) => !cell.trim())) return;
    const value = Number(row[indexes.value]);
    if (!row[indexes.channel] || !row[indexes.metric] || !Number.isFinite(value)) {
      skippedRows.push({ row: rowNumber, reason: "invalid channel, metric, or numeric value" });
      return;
    }
    records.push({
      channel: row[indexes.channel].trim(),
      metric: row[indexes.metric].trim(),
      value,
    });
  });

  return { records, skippedRows };
}

function parseRows(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(cell);
      cell = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}
