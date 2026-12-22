export function getUsers(): Promise<Response> {
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
    method: "GET",
    cache: "no-store",
  });
}

export function updateUserRole(
  id: string,
  payload: object
): Promise<Response> {
  return fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/users/${encodeURIComponent(id)}/role`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );
}

export function updateUserStatus(
  id: string,
  payload: object
): Promise<Response> {
  return fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/users/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );
}

export function getInternalUsers(): Promise<Response> {
  return fetch("/api/users", { cache: "no-store" });
}

export function updateInternalUser(
  id: string,
  payload: object
): Promise<Response> {
  return fetch(`/api/users/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
