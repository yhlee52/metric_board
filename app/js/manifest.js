import { MANIFEST_PATH } from "./config.js";
import { parseMetricFileName } from "./fileName.js";

export async function loadManifest() {
  const response = await fetch(MANIFEST_PATH, { cache: "no-store" });
  if (!response.ok) throw new Error(`Failed to load manifest: ${response.status}`);

  const manifest = await response.json();
  const diagnostics = { skippedFiles: [] };
  const files = Array.isArray(manifest.files)
    ? manifest.files.flatMap((fileName) => {
        const parsed = parseMetricFileName(fileName);
        if (!parsed) {
          diagnostics.skippedFiles.push({ fileName, reason: "file name does not match expected pattern" });
          return [];
        }
        return [parsed];
      })
    : [];

  return { manifest, files, diagnostics };
}
