# PGCD Metrics Leaderboard

Static frontend for exploring PGCD model metric CSV files. It uses plain HTML, CSS, JavaScript ES modules, native tables, SVG charts, and a Python standard-library static server.

No Docker, Node, npm, backend API, database, React, Vite, or external CDN is required.

## Local Test

```bash
python scripts/serve.py --host 127.0.0.1 --port 8080
```

Open:

```text
http://localhost:8080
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
  "generatedAt": "2026-06-28T12:00:00+09:00",
  "files": [
    "ver2.3.0_20260628_summary.csv",
    "ver2.3.0_20260628_channel.csv"
  ]
}
```

CSV file names must follow:

```text
{version}_{yyyymmdd}_{summary|channel}.csv
```

CSV files must include:

```csv
channel,metric,value
```

Summary files are shown on the main leaderboard. Channel files are loaded when a user drills down from a metric chart point.

## UI Features

- Manifest-driven CSV discovery
- Version, date, run, and metric search filters
- Prior, Sample, and Micro metric tabs
- Summary metric SVG charts and value tables
- Clickable chart points for channel drill-down
- Multi-run channel comparison when multiple runs are selected
- Channel metric selector, channel search, sorting, Top N control
- Diagnostics dialog for skipped files, skipped rows, failed files, missing channel files, and incomplete runs

## Related Documents

- [Running guide](docs/RUNNING.md)
- [Metrics data format](docs/DATA_FORMAT.md)
- [Static frontend architecture](docs/ARCHITECTURE.md)

## Requirements

No third-party Python packages are required. `requirements.txt` is intentionally dependency-free so standard workflows can still run:

```bash
pip install -r requirements.txt
```
