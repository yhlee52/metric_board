import { DEFAULT_ROUTE, DEFAULT_TAB } from "./config.js";

export function readRoute() {
  const raw = window.location.hash.replace(/^#/, "") || DEFAULT_ROUTE;
  const [path, query = ""] = raw.split("?");
  const params = new URLSearchParams(query);
  return { path: path || DEFAULT_ROUTE, params };
}

export function navigate(path, params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "" || (Array.isArray(value) && !value.length)) return;
    query.set(key, Array.isArray(value) ? value.join(",") : value);
  });
  window.location.hash = `${path}${query.toString() ? `?${query.toString()}` : ""}`;
}

export function readSummaryFilters(route, bounds) {
  const params = route.params;
  return {
    tab: params.get("tab") || DEFAULT_TAB,
    version: params.get("version") || "",
    startDate: params.get("startDate") || bounds.min || "",
    endDate: params.get("endDate") || bounds.max || "",
    runIds: splitParam(params.get("runIds")),
    search: params.get("search") || "",
  };
}

export function writeSummaryFilters(filters) {
  navigate("/summary", {
    tab: filters.tab,
    version: filters.version,
    startDate: filters.startDate,
    endDate: filters.endDate,
    runIds: filters.runIds,
    search: filters.search,
  });
}

export function splitParam(value) {
  return value ? value.split(",").filter(Boolean) : [];
}
