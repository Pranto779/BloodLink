export function getFunding(): Promise<Response> {
  return fetch("/api/funding", { cache: "no-store" });
}

export function submitFunding(
  payload: object
): Promise<Response> {
  return fetch("/api/funding", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
