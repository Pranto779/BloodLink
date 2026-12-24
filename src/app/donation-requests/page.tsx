"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Droplet,
  RefreshCw,
  AlertCircle,
  Heart,
} from "lucide-react";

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
}

async function fetchPendingDonations(): Promise<IDonation[]> {
  const response = await getDonations();

  if (!response.ok) {
    throw new Error("Failed to fetch donation requests");
  }

  const result = await response.json();

  const donationData: IDonation[] = Array.isArray(result)
    ? result
    : Array.isArray(result.data)
      ? result.data
      : [];

  return donationData.filter(
    (donation) => donation.status === "pending"
  );
}

function getRequestCode(id: string) {
  const suffix = id
    ?.replace(/[^a-zA-Z0-9]/g, "")
    .slice(-4)
    .toUpperCase();

  return suffix ? `BL-${suffix}` : "BLOOD REQUEST";
}

export default function DonationRequestsPage() {
  const [donations, setDonations] = useState<IDonation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get Pending Donation Requests
  const requestPendingDonations = useCallback(async () => {
    try {
      const pendingDonations = await fetchPendingDonations();

      setDonations(pendingDonations);
      setError("");
    } catch (err) {
      console.error("Donation fetch error:", err);
      setError("Failed to load donation requests. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial Fetch
  useEffect(() => {
    let isMounted = true;

    const loadDonations = async () => {
      try {
        const pendingDonations = await fetchPendingDonations();

        if (isMounted) {
          setDonations(pendingDonations);
          setError("");
        }
      } catch (err) {
        console.error("Donation fetch error:", err);
        if (isMounted) {
          setError("Failed to load donation requests. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadDonations();

    return () => {
      isMounted = false;
    };
  }, []);

  // Refresh
  const handleRefresh = () => {
    setLoading(true);
    setError("");
    requestPendingDonations();
  };

  return (
    <main className="min-h-[calc(100vh-72px)] flex-1 bg-[#FFF8F8] px-4 py-10 sm:px-6 lg:px-8 dark:bg-[#18181B]">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-white px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] text-[#B91C1C] uppercase shadow-xs dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
              <Heart size={14} fill="currentColor" />
              Save Lives, Donate Blood
            </div>

            <h1 className="text-3xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-4xl dark:text-white">
              Blood Donation Requests
            </h1>

            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Find people who need blood and help save a life.
            </p>
          </div>

          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 shadow-xs transition-all hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-60 sm:self-center dark:bg-card dark:text-zinc-200 dark:hover:bg-red-950/25"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Pending Count */}
        <div className="mb-8 flex items-center gap-3.5 rounded-2xl border border-border/90 bg-white p-4 shadow-[0_1px_2px_rgba(24,24,27,0.03)] dark:bg-card">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
            <Droplet size={21} fill="currentColor" />
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Available Requests
            </p>

            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              {donations.length}
            </h2>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex min-h-[300px] flex-col items-center justify-center">
            <div className="h-11 w-11 animate-spin rounded-full border-[3px] border-red-100 border-t-[#DC2626]" />

            <p className="mt-4 text-sm font-medium text-muted-foreground">
              Loading donation requests...
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border/90 bg-white px-5 py-12 text-center shadow-sm dark:bg-card">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-[#DC2626] dark:bg-red-950/35">
              <AlertCircle size={27} />
            </div>

            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
              Something went wrong
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">{error}</p>

            <button
              onClick={handleRefresh}
              className="mt-5 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-red-600/20 transition hover:opacity-95"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && donations.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-red-200 bg-white px-5 py-16 text-center dark:border-red-900/60 dark:bg-card">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
              <Droplet size={30} />
            </div>

            <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
              No Pending Requests
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              There are currently no pending blood donation requests.
              Please check again later.
            </p>
          </div>
        )}

        {/* Donation Cards */}
        {!loading && !error && donations.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {donations.map((donation) => (
              <RequestCard
                key={donation._id}
                requestCode={getRequestCode(donation._id)}
                recipientName={donation.recipientName}
                bloodGroup={donation.bloodGroup}
                location={
                  [donation.recipientUpazila, donation.recipientDistrict]
                    .filter(Boolean)
                    .join(", ") || "Location not specified"
                }
                hospital={donation.hospitalName}
                date={donation.donationDate}
                time={donation.donationTime}
                status={donation.status}
                href={`/donation-requests/${donation._id}`}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}