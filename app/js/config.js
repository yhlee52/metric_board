export const METRICS_BASE_PATH = "/pgcd-metrics";
export const MANIFEST_PATH = `${METRICS_BASE_PATH}/manifest.json`;
export const DEFAULT_ROUTE = "/summary";
export const DEFAULT_TAB = "prior";
export const DEFAULT_TOP_N = 20;
export const SUMMARY_CHANNEL = "__all__";
export const DEFAULT_STEP = "default";
export const PREFERRED_SUMMARY_METRICS = [
  "prior_ace_mean",
  "prior_center_nmae_mean",
  "sample_crps_norm_mean",
  "sample_winkler_norm_mean",
  "prior_coverage_error_micro",
  "sample_coverage_error_micro",
];
