# Metrics Data Format

## Manifest

The UI starts by loading:

```text
/pgcd-metrics/manifest.json
```

Expected shape:

```json
{
  "generatedAt": "2026-06-29T10:00:00+09:00",
  "files": [
    "eval_ver2.3.1_20260628_summary.csv",
    "eval_ver2.3.1_20260628_channel.csv"
  ]
}
```

Only files listed in `files` are fetched.

## CSV File Names

File names must follow:

```text
{step}_{version}_{yyyymmdd}_{summary|channel}.csv
```

Examples:

```text
eval_ver2.3.1_20260628_summary.csv
eval_ver2.3.1_20260628_channel.csv
```

Summary and channel files with the same step, version, and date are grouped into one run:

```text
{step}__{version}__{yyyy-mm-dd}
```

Example:

```text
eval__ver2.3.1__2026-06-28
```

## CSV Columns

Both summary and channel CSV files must include:

```csv
channel,metric,value
```

`value` must be numeric. Invalid rows are skipped and shown in the diagnostics dialog.

## Summary CSV

Summary CSV files are used on the main leaderboard.

Example:

```csv
channel,metric,value
__all__,prior_ace_mean,0.1
__all__,prior_ace_std,0.02
__all__,sample_crps_norm_mean,0.3
__all__,prior_coverage_error_micro,0.05
```

Default visible summary metrics:

The first screen shows the hard-coded preferred summary metrics from `app/js/config.js`. Use `Expand metrics` in the UI to show the other default-visible metrics.

Default-visible metric rules:

- `prior`: metrics ending with `_mean`
- `sample`: metrics ending with `_mean`
- `micro`: metrics ending with `micro`

`_std` rows are loaded and preserved, but hidden by default.

## Channel CSV

Channel CSV files are loaded when the user drills down from a summary chart point.

Example:

```csv
channel,metric,value
CH_NO_1,prior_ace,0.1
CH_NO_2,prior_ace,0.2
CH_NO_1,sample_crps_norm,0.3
```

Summary metric names are mapped to channel metric names by removing `_mean` or `_std`.

Examples:

```text
prior_ace_mean -> prior_ace
sample_crps_norm_mean -> sample_crps_norm
prior_coverage_error_micro -> prior_coverage_error_micro
```
