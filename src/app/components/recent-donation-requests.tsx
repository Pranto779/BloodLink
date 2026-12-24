"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Droplet, RefreshCw } from "lucide-react";

import { RequestCard } from "@/components/request-card";
import { getDonations } from "@/services/donations.service";

interface IDonation {
  _id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  hospitalName?: string;
  fullAddress?: string;
  status: string;
  createdAt?: string;
}

const MAX_RECENT_REQUESTS = 6;

function getRequestCode(id: string) {
  const suffix = id
    ?.replace(/[^a-zA-Z0-9]/g, "")
    .slice(-4)
    .toUpperCase();

  return suffix ? `BL-${suffix}` : "BLOOD REQUEST";
}

async function fetchRecentDonations(): Promise<IDonation[]> {
  const response = await getDonations();

  if (!response.ok) {
    throw new Error("Failed to fetch donation requests");
  }

  const result = (await response.json()) as
    | IDonation[]
    | { data?: IDonation[]; donations?: IDonation[] }
    | null;

  const donationData: IDonation[] = Array.isArray(result)
    ? result
    : Array.isArray(result?.data)
      ? result.data
      : Array.isArray(result?.donations)
        ? result.donations
        : [];

  return donationData
    .filter(
      (donation) =>
        String(donation.status ?? "").toLowerCase().trim() === "pending",
    )
    .sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bTime - aTime;
    })
    .slice(0, MAX_RECENT_REQUESTS);
}

export default function RecentDonationRequests() {
  const [donations, setDonations] = useState<IDonation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadDonations = async () => {
      try {
        const recentDonations = await fetchRecentDonations();

        if (!active) return;

        setDonations(recentDonations);
        setError("");
      } catch (err) {
        console.error("Recent donation requests fetch error:", err);

        if (!active) return;

        setError(
          "We couldn't load recent donation requests right now. Please try again.",
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadDonations();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    setRefreshKey((key) => key + 1);
  };

  return (
    <section className="border-y border-red-100/60 bg-[#FFF8F8] px-5 py-20 sm:px-6 sm:py-24 lg:px-8 dark:border-red-950/40 dark:bg-[#1B1415]">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-white px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#B91C1C] uppercase shadow-xs dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
              Urgent Blood Requests
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-4xl dark:text-white">
              Recent Donation{" "}
              <span className="text-[#DC2626]">Requests</span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              Someone needs your help today. Explore recent blood donation
              requests and become a reason for someone&apos;s smile.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 text-sm font-bold text-[#B91C1C] shadow-xs transition-all hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 dark:border-red-900 dark:bg-zinc-900 dark:text-red-300 dark:hover:bg-red-950/25"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <Link
              href="/donation-requests"
              className="hidden h-11 shrink-0 items-center gap-2 rounded-xl border border-red-200 bg-white px-5 text-sm font-bold text-[#B91C1C] shadow-xs transition-all hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-50 sm:inline-flex dark:border-red-900 dark:bg-zinc-900 dark:text-red-300 dark:hover:bg-red-950/25"
            >
              View All Requests
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: MAX_RECENT_REQUESTS }).map((_, index) => (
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
                  <div className="h-8 w-2/3 animate-pulse rounded bg-muted" />

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="h-9 animate-pulse rounded bg-muted" />
                    <div className="h-9 animate-pulse rounded bg-muted" />
                  </div>

                  <div className="mt-5 h-11 w-full animate-pulse rounded-xl bg-muted" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border/90 bg-white px-5 py-12 text-center shadow-sm dark:bg-card">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-[#DC2626] dark:bg-red-950/35 dark:text-red-300">
              <AlertCircle size={27} />
            </div>

            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
              Could not load donation requests
            </h3>

            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {error}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-red-600/20 transition hover:opacity-95"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && donations.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-red-200 bg-white px-5 py-14 text-center dark:border-red-900/60 dark:bg-card">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
              <Droplet size={30} />
            </div>

            <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
              No Recent Requests
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              There are currently no pending blood donation requests. Check
              back soon or explore all available requests.
            </p>

            <Link
              href="/donation-requests"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-red-600/20 transition hover:opacity-95"
            >
              View All Requests
              <ArrowRight size={15} />
            </Link>
          </div>
        )}

        {/* Donation Request Cards */}
        {!loading && !error && donations.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {donations.map((request) => (
              <RequestCard
                key={request._id}
                requestCode={getRequestCode(request._id)}
                recipientName={request.recipientName}
                bloodGroup={request.bloodGroup}
                location={
                  [request.recipientUpazila, request.recipientDistrict]
                    .filter(Boolean)
                    .join(", ") || "Location not specified"
                }
                hospital={request.hospitalName}
                date={request.donationDate}
                time={request.donationTime}
                status={request.status}
                href={`/donation-requests/${request._id}`}
              />
            ))}
          </div>
        )}

        {/* Mobile View All Button */}
        <div className="mt-10 text-center sm:hidden">
          <Link
            href="/donation-requests"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-6 text-sm font-bold text-white shadow-md shadow-red-600/20 transition hover:opacity-95"
          >
            View All Requests
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
