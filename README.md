# PGCD Metrics Leaderboard

Static frontend for exploring PGCD model metric CSV files. It uses plain HTML, CSS, JavaScript ES modules, native tables, SVG charts, and a Python standard-library static server.

No Docker, Node, npm, backend API, database, React, Vite, or external CDN is required.

## Current Focus

This version is optimized for quick static review of many model runs:

- Filter runs by STEP, version, and date
- Compare selected runs through `Compare runs`
- Drill down from summary metrics into channel-level comparison
- Keep all state in the URL hash so filtered views can be shared

## Local Test

Run from the project root:

```bash
python scripts/serve.py --host 127.0.0.1 --port 8080
```

Open:

```text
http://localhost:8080
```

The execution command did not change when STEP filtering was added. The main change is the metrics file naming rule:

```text
{step}_{version}_{yyyymmdd}_{summary|channel}.csv
```

More detailed execution notes are in [docs/RUNNING.md](docs/RUNNING.md).

## Shared Network Run

```bash
python scripts/serve.py --host 0.0.0.0 --port 8080
```

Open from the same network:

```text
http://{notebook-ip}:8080
```

## External Metrics Directory

```bash
python scripts/serve.py --host 0.0.0.0 --port 8080 --metrics-dir /data/pgcd-metrics
```

The UI will read:

```text
/pgcd-metrics/manifest.json
/pgcd-metrics/{csvFileName}
```

from the directory passed as `--metrics-dir`.

## Metrics File Layout

The default sample files live in `pgcd-metrics/`.

`manifest.json`:

```json
{
  "generatedAt": "2026-06-29T10:00:00+09:00",
  "files": [
    "eval_ver2.3.1_20260628_summary.csv",
    "eval_ver2.3.1_20260628_channel.csv",
    "prod_ver2.3.1_20260629_summary.csv",
    "prod_ver2.3.1_20260629_channel.csv"
  ]
}
```

CSV file names must follow:

```text
{step}_{version}_{yyyymmdd}_{summary|channel}.csv
```

Summary and channel CSV files are paired into one run when `step`, `version`, and `date` match.

CSV files must include:

```csv
channel,metric,value
```

Summary files are shown on the main leaderboard. Channel files are loaded when a user drills down from a metric chart point.

## Main Workflow

1. Start the static server and open `http://localhost:8080`.
2. Use `Step`, `Version`, and date filters to narrow the main leaderboard.
3. Use `Compare runs` to explicitly choose the N runs that should be compared in channel drill-down.
4. Click a point in a summary metric chart to open channel detail for the selected runs.
5. In channel detail, choose the channel metric, sort mode, channel search, and Top N.

`Step` and `Version` filters control what appears on the summary page. `Compare runs` controls which runs are carried into channel-level comparison.

## UI Features

- Manifest-driven CSV discovery
- Step, version, date, metric search, and highlighted `Compare runs` filters
- Prior, Sample, and Micro metric tabs
- Focused metric list by default, with `Expand metrics` for the remaining default-visible metrics
- Summary metric SVG charts and value tables
- Latest and best values on each summary metric card
- Best-value horizontal marker on summary charts
- Clickable chart points for channel drill-down
- Multi-run channel comparison when runs are selected through `Compare runs`
- Channel metric selector, channel search, sorting, Top N control
- Diagnostics dialog for skipped files, skipped rows, failed files, missing channel files, and incomplete runs

## Known UX Follow-Ups

- Improve the run-picking interaction when the number of runs becomes large. A dropdown works for the current sample size, but a direct click or dedicated selection view may scale better.
- Strengthen labels in the channel comparison view so selected runs are easier to distinguish.
- Consider a first-class metric picker if users need arbitrary N-metric selection beyond `Focused metrics`, search, and `Expand metrics`.

## Related Documents

- [Running guide](docs/RUNNING.md)
- [Metrics data format](docs/DATA_FORMAT.md)
- [Static frontend architecture](docs/ARCHITECTURE.md)

## Requirements

No third-party Python packages are required. `requirements.txt` is intentionally dependency-free so standard workflows can still run:

```bash
pip install -r requirements.txt
```
