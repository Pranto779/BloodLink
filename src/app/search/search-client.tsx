"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Droplet,
  Loader2,
  MapPin,
  RefreshCw,
  RotateCcw,
  Search,
  Users,
  X,
} from "lucide-react";

import type { District, Upazila } from "@/lib/bd-locations";
import { searchDonors } from "@/services/donors.service";
import {
  getRegistrationDistricts,
  getRegistrationUpazilas,
} from "@/services/locations.service";

interface Donor {
  id: string;
  name: string;
  image?: string | null;
  bloodGroup: string;
  district: string;
  upazila: string;
  createdAt?: string | null;
}

const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

const ITEMS_PER_PAGE = 9;

const selectClass =
  "h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm font-medium text-zinc-900 shadow-xs outline-none transition-all hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900";

function formatMemberSince(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
  });
}

function getDonorCode(id: string) {
  const suffix = id
    ?.replace(/[^a-zA-Z0-9]/g, "")
    .slice(-4)
    .toUpperCase();

  return suffix ? `BL-${suffix}` : "BLOOD DONOR";
}

function DonorCard({ donor }: { donor: Donor }) {
  const location =
    [donor.upazila, donor.district].filter(Boolean).join(", ") ||
    "Location not specified";

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-border/90 bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_18px_40px_-34px_rgba(127,29,29,0.38)] transition-all duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-xl hover:shadow-red-950/[0.07] sm:p-6 dark:bg-card dark:hover:border-red-500/35">
      {/* Card Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
            {getDonorCode(donor.id)}
          </p>

          <h2 className="mt-1.5 break-words text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            {donor.name}
          </h2>
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FEE2E2] text-lg font-extrabold text-[#B91C1C] ring-1 ring-red-200/70 transition-transform duration-300 group-hover:scale-105 dark:bg-red-950/60 dark:text-red-300 dark:ring-red-900/60">
          {donor.bloodGroup || "—"}
        </div>
      </div>

      {/* Status */}
      <div className="mt-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70 dark:bg-emerald-950/25 dark:text-emerald-300 dark:ring-emerald-900/50">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Active Donor
        </span>
      </div>

      {/* Divider */}
      <div className="my-5 border-t border-border/80" />

      {/* Donor Information */}
      <div className="flex flex-1 flex-col gap-3.5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626] dark:bg-red-500/10 dark:text-red-400">
            <MapPin size={15} strokeWidth={1.9} />
          </span>

          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground">
              Location
            </p>

            <p className="mt-0.5 break-words text-sm font-semibold text-zinc-800 dark:text-zinc-100">
              {location}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626] dark:bg-red-500/10 dark:text-red-400">
            <CalendarDays size={15} strokeWidth={1.9} />
          </span>

          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground">
              Member Since
            </p>

            <p className="mt-0.5 break-words text-sm font-semibold text-zinc-800 dark:text-zinc-100">
              {formatMemberSince(donor.createdAt)}
            </p>
          </div>
        </div>
      </div>

      {/* Action */}
      <Link
        href="/dashboard/donor/create-donation-request"
        className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-200/80 bg-red-50/50 text-sm font-bold text-[#B91C1C] transition-all hover:border-[#DC2626] hover:bg-[#DC2626] hover:text-white hover:shadow-md hover:shadow-red-600/20 dark:border-red-500/25 dark:bg-red-500/[0.06] dark:text-red-300 dark:hover:border-[#DC2626] dark:hover:bg-[#DC2626] dark:hover:text-white"
      >
        Request Blood
        <ArrowRight
          size={16}
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
      </Link>
    </article>
  );
}

export default function SearchDonorsClient() {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");

  const [districts, setDistricts] = useState<District[]>([]);
  const [upazilas, setUpazilas] = useState<Upazila[]>([]);
  const [locationsLoading, setLocationsLoading] = useState(true);
  const [locationsError, setLocationsError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  // Debounce name search
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);

    return () => window.clearTimeout(timer);
  }, [query]);

  // Load location filters
  useEffect(() => {
    let isMounted = true;

    const loadLocations = async () => {
      try {
        setLocationsLoading(true);
        setLocationsError("");

        const [districtResponse, upazilaResponse] = await Promise.all([
          getRegistrationDistricts(),
          getRegistrationUpazilas(),
        ]);

        if (!districtResponse.ok || !upazilaResponse.ok) {
          throw new Error("Unable to load location data.");
        }

        const [districtJson, upazilaJson] = await Promise.all([
          districtResponse.json() as Promise<{ districts?: District[] }>,
          upazilaResponse.json() as Promise<{ upazilas?: Upazila[] }>,
        ]);

        if (isMounted) {
          setDistricts(
            Array.isArray(districtJson.districts)
              ? districtJson.districts
              : []
          );

          setUpazilas(
            Array.isArray(upazilaJson.upazilas)
              ? upazilaJson.upazilas
              : []
          );
        }
      } catch (err) {
        console.error("Location loading error:", err);

        if (isMounted) {
          setLocationsError(
            "Location filters could not be loaded. You can still search by name and blood group."
          );
        }
      } finally {
        if (isMounted) {
          setLocationsLoading(false);
        }
      }
    };

    void loadLocations();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredUpazilas = useMemo(() => {
    if (!district) return [];

    const selectedDistrict = districts.find(
      (item) => item.name === district
    );

    if (!selectedDistrict) return [];

    return upazilas
      .filter((item) => item.district_id === selectedDistrict.id)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [district, districts, upazilas]);

  // Fetch matching donors
  useEffect(() => {
    const controller = new AbortController();

    const loadDonors = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await searchDonors(
          {
            query: debouncedQuery,
            bloodGroup,
            district,
            upazila,
          },
          controller.signal
        );

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(result.error || "Failed to search donors");
        }

        if (controller.signal.aborted) return;

        setDonors(Array.isArray(result.donors) ? result.donors : []);
      } catch (err) {
        if (
          (err instanceof DOMException && err.name === "AbortError") ||
          controller.signal.aborted
        ) {
          return;
        }

        console.error("Donor search error:", err);
        setDonors([]);
        setError("We couldn't load donors right now. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadDonors();

    return () => {
      controller.abort();
    };
  }, [debouncedQuery, bloodGroup, district, upazila, refreshKey]);

  const activeFilterCount =
    (query.trim() ? 1 : 0) +
    (bloodGroup ? 1 : 0) +
    (district ? 1 : 0) +
    (upazila ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0;

  const totalPages = Math.max(1, Math.ceil(donors.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDonors = donors.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const startIndex =
    donors.length > 0 ? (safePage - 1) * ITEMS_PER_PAGE + 1 : 0;
  const endIndex = Math.min(safePage * ITEMS_PER_PAGE, donors.length);

  const handleReset = () => {
    setQuery("");
    setDebouncedQuery("");
    setBloodGroup("");
    setDistrict("");
    setUpazila("");
    setCurrentPage(1);
  };

  const handleClearQuery = () => {
    setQuery("");
    setDebouncedQuery("");
    setCurrentPage(1);
  };

  const handleRefresh = () => {
    setRefreshKey((key) => key + 1);
  };

  return (
    <main className="relative min-h-[calc(100vh-72px)] flex-1 overflow-hidden bg-[#FFF8F8] px-4 py-10 sm:px-6 lg:px-8 dark:bg-[#18181B]">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-red-100/60 via-[#FFF8F8]/40 to-transparent dark:from-red-950/20 dark:via-transparent"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-white px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-[#B91C1C] uppercase shadow-xs dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              <Users size={14} />
              Donor Directory
            </div>

            <h1 className="text-3xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-4xl dark:text-white">
              Search Blood Donors
            </h1>

            <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
              Find active donors in our community by blood group, district,
              and upazila, then create a blood request when you need help.
            </p>
          </div>

          <Link
            href="/donation-requests"
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 shadow-xs transition-all hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] sm:self-center dark:bg-card dark:text-zinc-200 dark:hover:bg-red-950/25"
          >
            <Droplet size={16} fill="currentColor" />
            Emergency Requests
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* Search & Filters */}
        <section className="mb-6 rounded-2xl border border-border/90 bg-white p-4 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_18px_40px_-36px_rgba(127,29,29,0.35)] sm:p-5 dark:bg-card">
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
            />

            <input
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search donors by name..."
              aria-label="Search donors by name"
              className="h-12 w-full rounded-xl border border-input bg-white pr-11 pl-10 text-sm font-medium text-zinc-900 shadow-xs outline-none transition-all placeholder:text-muted-foreground hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
            />

            {loading ? (
              <Loader2
                size={17}
                className="absolute top-1/2 right-3.5 -translate-y-1/2 animate-spin text-[#DC2626]"
              />
            ) : query ? (
              <button
                type="button"
                onClick={handleClearQuery}
                aria-label="Clear donor search"
                className="absolute top-1/2 right-3 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-red-50 hover:text-[#DC2626] dark:hover:bg-red-950/30"
              >
                <X size={16} />
              </button>
            ) : null}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
            <div>
              <label
                htmlFor="blood-group-filter"
                className="mb-1.5 block text-[11px] font-bold tracking-wider text-muted-foreground uppercase"
              >
                Blood Group
              </label>

              <select
                id="blood-group-filter"
                value={bloodGroup}
                onChange={(event) => {
                  setBloodGroup(event.target.value);
                  setCurrentPage(1);
                }}
                className={selectClass}
              >
                <option value="">All Blood Groups</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="district-filter"
                className="mb-1.5 block text-[11px] font-bold tracking-wider text-muted-foreground uppercase"
              >
                District
              </label>

              <select
                id="district-filter"
                value={district}
                disabled={locationsLoading}
                onChange={(event) => {
                  setDistrict(event.target.value);
                  setUpazila("");
                  setCurrentPage(1);
                }}
                className={selectClass}
              >
                <option value="">
                  {locationsLoading ? "Loading districts..." : "All Districts"}
                </option>
                {districts.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="upazila-filter"
                className="mb-1.5 block text-[11px] font-bold tracking-wider text-muted-foreground uppercase"
              >
                Upazila
              </label>

              <select
                id="upazila-filter"
                value={upazila}
                disabled={!district || locationsLoading}
                onChange={(event) => {
                  setUpazila(event.target.value);
                  setCurrentPage(1);
                }}
                className={selectClass}
              >
                <option value="">
                  {!district
                    ? "Select district first"
                    : "All Upazilas"}
                </option>
                {filteredUpazilas.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleReset}
              disabled={!hasActiveFilters}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 text-sm font-semibold text-zinc-700 shadow-xs transition-all hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-red-950/25"
            >
              <RotateCcw size={15} />
              Reset
            </button>
          </div>

          {locationsError && (
            <p className="mt-3 flex items-start gap-2 text-xs font-medium text-amber-700 dark:text-amber-300">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              {locationsError}
            </p>
          )}
        </section>

        {/* Loading State */}
        {loading && donors.length === 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-border/90 bg-white p-5 shadow-sm sm:p-6 dark:bg-card"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="h-2.5 w-16 animate-pulse rounded bg-muted" />
                    <div className="h-5 w-36 animate-pulse rounded bg-muted" />
                  </div>

                  <div className="h-12 w-12 animate-pulse rounded-full bg-red-100 dark:bg-red-950/40" />
                </div>

                <div className="mt-4 h-5 w-24 animate-pulse rounded-full bg-muted" />

                <div className="my-5 border-t border-border/80" />

                <div className="space-y-4">
                  <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="h-8 w-1/2 animate-pulse rounded bg-muted" />
                  <div className="mt-5 h-11 w-full animate-pulse rounded-xl bg-muted" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border/90 bg-white px-5 py-12 text-center shadow-sm dark:bg-card">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-[#DC2626] dark:bg-red-950/35">
              <AlertCircle size={27} />
            </div>

            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
              Something went wrong
            </h2>

            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {error}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-red-600/20 transition hover:opacity-95"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && donors.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-red-200 bg-white px-5 py-16 text-center dark:border-red-900/60 dark:bg-card">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
              <Users size={30} />
            </div>

            <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
              No Donors Found
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              No active donors match your current search. Try another blood
              group, location, or name.
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-red-600/20 transition hover:opacity-95"
              >
                <RotateCcw size={15} />
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Results */}
        {!error && donors.length > 0 && (
          <>
            <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border/90 bg-white p-3.5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:flex-row sm:items-center sm:justify-between dark:bg-card">
              <p className="text-xs text-muted-foreground">
                Showing{" "}
                <span className="font-bold text-zinc-700 dark:text-zinc-200">
                  {startIndex} - {endIndex}
                </span>{" "}
                of{" "}
                <span className="font-bold text-zinc-700 dark:text-zinc-200">
                  {donors.length}
                </span>{" "}
                donor{donors.length === 1 ? "" : "s"}
              </p>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-xl border border-border bg-white px-3.5 text-xs font-semibold text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-red-950/25"
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            <div
              className={`grid grid-cols-1 gap-6 transition-opacity md:grid-cols-2 xl:grid-cols-3 ${
                loading ? "opacity-60" : ""
              }`}
              aria-busy={loading}
            >
              {paginatedDonors.map((donor) => (
                <DonorCard key={donor.id} donor={donor} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-border/90 bg-white p-3.5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:flex-row sm:items-center sm:justify-between dark:bg-card">
                <p className="text-xs text-muted-foreground">
                  Page{" "}
                  <span className="font-bold text-zinc-700 dark:text-zinc-200">
                    {safePage}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-zinc-700 dark:text-zinc-200">
                    {totalPages}
                  </span>
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() =>
                      setCurrentPage(Math.max(1, safePage - 1))
                    }
                    className="flex h-9 items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-red-950/25"
                  >
                    <ChevronLeft size={14} />
                    Previous
                  </button>

                  <span className="min-w-[65px] text-center text-xs font-bold text-zinc-700 dark:text-zinc-200">
                    {safePage} / {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() =>
                      setCurrentPage(Math.min(totalPages, safePage + 1))
                    }
                    className="flex h-9 items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-red-950/25"
                  >
                    Next
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
