export interface DonorSearchParams {
  query?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
}

export function searchDonors(
  params: DonorSearchParams,
  signal?: AbortSignal
): Promise<Response> {
  const searchParams = new URLSearchParams();

  if (params.query?.trim()) {
    searchParams.set("query", params.query.trim());
  }

  if (params.bloodGroup?.trim()) {
    searchParams.set("bloodGroup", params.bloodGroup.trim());
  }

  if (params.district?.trim()) {
    searchParams.set("district", params.district.trim());
  }

  if (params.upazila?.trim()) {
    searchParams.set("upazila", params.upazila.trim());
  }

  const queryString = searchParams.toString();

  return fetch(`/api/donors${queryString ? `?${queryString}` : ""}`, {
    cache: "no-store",
    signal,
  });
}
