export function createCheckoutSession(
  payload: { amount: number }
): Promise<Response> {
  return fetch("/api/payments/create-checkout-session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
