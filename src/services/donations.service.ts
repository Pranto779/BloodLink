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

export function createDonation(payload: object): Promise<Response> {
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}/donation`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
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

export function deleteDonationEncoded(id: string): Promise<Response> {
  return fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/donations/delete/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
}

export function deleteDonationUnencoded(id: string): Promise<Response> {
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}/donations/delete/${id}`, {
    method: "DELETE",
  });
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
