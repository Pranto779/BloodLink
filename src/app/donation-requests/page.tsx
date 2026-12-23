"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Droplet,
  MapPin,
  CalendarDays,
  Clock,
  Hospital,
  RefreshCw,
  AlertCircle,
  ArrowRight,
  Heart,
} from "lucide-react";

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
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-sm font-semibold text-red-600">
              <Heart size={16} />
              Save Lives, Donate Blood
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Blood Donation Requests
            </h1>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Find people who need blood and help save a life.
            </p>
          </div>

          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60 sm:self-center"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Pending Count */}
        <div className="mb-8 flex items-center gap-3 rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <Droplet size={24} />
          </div>

          <div>
            <p className="text-sm font-medium text-slate-500">
              Available Requests
            </p>

            <h2 className="text-2xl font-bold text-slate-900">
              {donations.length}
            </h2>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex min-h-[300px] flex-col items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-red-100 border-t-red-600" />

            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading donation requests...
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-red-100 bg-white px-5 py-12 text-center shadow-sm">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle size={28} />
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Something went wrong
            </h3>

            <p className="mt-2 text-sm text-slate-500">{error}</p>

            <button
              onClick={handleRefresh}
              className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && donations.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
              <Droplet size={32} />
            </div>

            <h3 className="text-xl font-bold text-slate-900">
              No Pending Requests
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
              There are currently no pending blood donation requests.
              Please check again later.
            </p>
          </div>
        )}

        {/* Donation Cards */}
        {!loading && !error && donations.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {donations.map((donation) => (
              <div
                key={donation._id}
                className="group flex h-full flex-col rounded-3xl border border-rose-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Recipient
                    </p>

                    <h2 className="break-words text-xl font-bold text-slate-900">
                      {donation.recipientName}
                    </h2>
                  </div>

                  {/* Blood Group */}
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 shadow-sm transition duration-300 group-hover:scale-105 group-hover:bg-rose-100">
                    <span className="font-serif text-xl font-bold text-red-700">
                      {donation.bloodGroup}
                    </span>
                  </div>
                </div>

                {/* Pending Status */}
                <div className="mt-5">
                  <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-100">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    Pending
                  </span>
                </div>

                {/* Divider */}
                <div className="my-7 border-t border-gray-100" />

                {/* Donation Information */}
                <div className="flex flex-1 flex-col gap-5">
                  {/* Location */}
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                      <MapPin size={19} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-400">
                        Location
                      </p>

                      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                        {donation.recipientUpazila},{" "}
                        {donation.recipientDistrict}
                      </p>
                    </div>
                  </div>

                  {/* Hospital */}
                  {donation.hospitalName && (
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Hospital size={19} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-400">
                          Hospital
                        </p>

                        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                          {donation.hospitalName}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Donation Date */}
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                      <CalendarDays size={19} />
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Donation Date
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {new Date(donation.donationDate).toLocaleDateString(
                          "en-GB",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Donation Time */}
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Clock size={19} />
                    </div>

                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Donation Time
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {donation.donationTime}
                      </p>
                    </div>
                  </div>

                  {/* Full Address */}
                  {donation.fullAddress && (
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs font-medium text-slate-400">
                        Full Address
                      </p>

                      <p className="mt-1 break-words text-sm leading-6 text-slate-700">
                        {donation.fullAddress}
                      </p>
                    </div>
                  )}
                </div>

                {/* Details Button */}
                <Link
                  href={`/donation-requests/${donation._id}`}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
                >
                  View Details
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}