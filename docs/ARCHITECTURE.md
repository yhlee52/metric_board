# Static Frontend Architecture

## Goal

This project is a static browser UI for inspecting PGCD metric CSV files. It does not require Docker, Nginx, a backend API, a database, Node, npm, React, Vite, or a CDN.

## Directory Layout

```text
app/
  index.html
  css/style.css
  js/
    main.js
    router.js
    state.js
    manifest.js
    csvLoader.js
    fileName.js
    metricClassifier.js
    runs.js
    summaryRecords.js
    channelRecords.js
    pivot.js
    format.js
    components/

pgcd-metrics/
  manifest.json
  *.csv

scripts/
  serve.py

docs/
  RUNNING.md
  DATA_FORMAT.md
  ARCHITECTURE.md
```

## Server

`scripts/serve.py` uses only the Python standard library.

Responsibilities:

- Serve `app/index.html` at `/`
- Serve static UI assets from `app/`
- Serve `/pgcd-metrics/manifest.json` and CSV files from `pgcd-metrics/`
- Support `--metrics-dir` for external metric storage
- Avoid server-side application logic

## Browser Flow

1. Load `/pgcd-metrics/manifest.json`
2. Parse file names into step, version, date, type, and run ID
3. Load summary CSV files listed in the manifest
4. Render summary metric tabs, filters, charts, and tables
5. Navigate through hash routes such as `#/summary`
6. On chart point click, navigate to `#/channel-detail?...`
7. Load selected channel CSV files
8. Render channel comparison chart and channel x run matrix table

## Routing

The UI uses hash routing so it works with a basic static file server.

Examples:

```text
http://localhost:8080/#/summary
http://localhost:8080/#/channel-detail?summaryMetric=prior_ace_mean&metric=prior_ace&runIds=eval__ver2.3.1__2026-06-28
```

## Diagnostics

The diagnostics dialog reports:

- Skipped files
- Skipped CSV rows
- Failed file loads
- Missing channel files
- Incomplete runs
