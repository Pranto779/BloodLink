export function getRegistrationDistricts(): Promise<Response> {
  return fetch("/api/locations/districts");
}

export function getRegistrationUpazilas(): Promise<Response> {
  return fetch("/api/locations/upazilas");
}

export function getDistricts(): Promise<Response> {
  return fetch("/api/locations/districts", {
    cache: "no-store",
  });
}

export function getUpazilas(districtId: string): Promise<Response> {
  return fetch(
    `/api/locations/upazilas?districtId=${encodeURIComponent(districtId)}`,
    {
      cache: "no-store",
    }
  );
}
