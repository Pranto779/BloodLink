export function getDashboardStats(signal: AbortSignal): Promise<Response> {
  return fetch("/api/dashboard/stats", {
    cache: "no-store",
    credentials: "same-origin",
    signal,
  });
}
