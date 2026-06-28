# Running PGCD Metrics Leaderboard

## Local Test

Run from the project root:

```bash
python scripts/serve.py --host 127.0.0.1 --port 8080
```

Open:

```text
http://localhost:8080
```

## Shared Network Run

Run from the project root:

```bash
python scripts/serve.py --host 0.0.0.0 --port 8080
```

Open from a machine on the same network:

```text
http://{notebook-ip}:8080
```

## External Metrics Directory

Use `--metrics-dir` when metric files are stored outside this repository:

```bash
python scripts/serve.py --host 0.0.0.0 --port 8080 --metrics-dir /data/pgcd-metrics
```

The browser still requests:

```text
/pgcd-metrics/manifest.json
/pgcd-metrics/{csvFileName}
```

The server maps those requests to the directory passed by `--metrics-dir`.

## Optional Environment Setup

No third-party Python packages are required. If your workflow expects a requirements install step, this command is safe:

```bash
pip install -r requirements.txt
```

## Quick Verification

After starting the server, check:

```text
http://localhost:8080
http://localhost:8080/pgcd-metrics/manifest.json
```

If the UI loads but no metrics appear, verify that `manifest.json` exists and lists CSV file names that match the required naming rule.
