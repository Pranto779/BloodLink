export const DONATION_REQUESTS_UPDATED_EVENT =
  "bloodlink:donation-requests-updated";

function notifyDonationRequestsUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(DONATION_REQUESTS_UPDATED_EVENT));
  }
}

export function getDonations(): Promise<Response> {
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}/donations`, {
    cache: "no-store",
  });
}

export function getDonationDetails(id: string): Promise<Response> {
  return fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/donation-details/${encodeURIComponent(id)}`,
    { cache: "no-store" }
  );
}

export function getDonationsByEmail(email: string): Promise<Response> {
  return fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/donations/${encodeURIComponent(email)}`,
    { cache: "no-store" }
  );
}

export async function createDonation(payload: object): Promise<Response> {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/donation`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (response.ok) {
    notifyDonationRequestsUpdated();
  }

  return response;
}

export function updateDonationEncoded(
  id: string,
  payload: object
): Promise<Response> {
  return fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/donations/update/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
}

export function updateDonationUnencoded(
  id: string,
  payload: object
): Promise<Response> {
  return fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/donations/update/${id}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteDonationEncoded(id: string): Promise<Response> {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/donations/delete/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );

  if (response.ok) {
    notifyDonationRequestsUpdated();
  }

  return response;
}

export async function deleteDonationUnencoded(id: string): Promise<Response> {
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/donations/delete/${id}`,
    { method: "DELETE" }
  );

  if (response.ok) {
    notifyDonationRequestsUpdated();
  }

  return response;
}

export function updateDonationStatusEncoded(
  id: string,
  payload: object
): Promise<Response> {
  return fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/donations/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
}

export function updateDonationStatusUnencoded(
  id: string,
  payload: object
): Promise<Response> {
  return fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/donations/${id}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
}
