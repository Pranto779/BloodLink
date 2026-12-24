export function createCheckoutSession(
  payload: { amount: number }
): Promise<Response> {
  return fetch("/api/payments/create-checkout-session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function getPayments(sessionId?: string): Promise<Response> {
  const url = sessionId
    ? `/api/payments?session_id=${encodeURIComponent(sessionId)}`
    : "/api/payments";

  return fetch(url, { cache: "no-store" });
}
