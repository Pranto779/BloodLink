import districtsJson from "@/data/districts.json";
import upazilasJson from "@/data/upazilas.json";

export interface District {
  id: string;
  division_id?: string;
  name: string;
  bn_name?: string;
}

export interface Upazila {
  id: string;
  district_id: string;
  name: string;
  bn_name?: string;
}

function extractTable(json: unknown, tableName: string): Record<string, unknown>[] {
  if (!Array.isArray(json)) return [];

  const table = json.find(
    (item): item is { type: string; name: string; data: Record<string, unknown>[] } =>
      typeof item === "object" &&
      item !== null &&
      "type" in item &&
      "name" in item &&
      item.type === "table" &&
      item.name === tableName &&
      "data" in item &&
      Array.isArray(item.data)
  );

  return table?.data ?? [];
}

function toName(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export const districts: District[] = extractTable(districtsJson, "districts")
  .map((item) => ({
    id: String(item.id ?? ""),
    division_id: item.division_id != null ? String(item.division_id) : undefined,
    name: toName(item.name),
    bn_name: typeof item.bn_name === "string" ? item.bn_name : undefined,
  }))
  .filter((item) => item.id && item.name)
  .sort((a, b) => a.name.localeCompare(b.name));

export const upazilas: Upazila[] = extractTable(upazilasJson, "upazilas")
  .map((item) => ({
    id: String(item.id ?? ""),
    district_id: String(item.district_id ?? ""),
    name: toName(item.name),
    bn_name: typeof item.bn_name === "string" ? item.bn_name : undefined,
  }))
  .filter((item) => item.id && item.district_id && item.name);
