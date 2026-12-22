"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import {
  Droplet,
  MapPin,
  CalendarDays,
  Clock,
  Eye,
  Loader2,
  AlertCircle,
  RefreshCw,
  Hospital,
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

export default function DonationRequestsPage() {
  const [donations, setDonations] = useState<IDonation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Pending Donation Requests
  const fetchDonations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getDonations();

      if (!response.ok) {
        throw new Error("Failed to fetch donation requests");
      }

      const result = await response.json();

      const donationData = Array.isArray(result)
        ? result
        : result?.data || result?.donations || [];

      if (!Array.isArray(donationData)) {
        throw new Error("Invalid donation data");
      }

      // Only Pending Requests
      const pendingDonations = donationData.filter(
        (donation: IDonation) =>
          donation.status?.toLowerCase() === "pending"
      );

      setDonations(pendingDonations);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);

  // Format Date
  const formatDate = (date: string) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-10 text-center">

          <div className="mb-3 flex justify-center">
            <div className="rounded-full bg-red-100 p-3">
              <Droplet
                size={30}
                className="fill-red-600 text-red-600"
              />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Blood Donation Requests
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-gray-500">
            Someone needs your help. Explore pending blood
            donation requests and be a lifesaver.
          </p>

        </div>

        {/* Request Count */}
        {!loading && !error && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-xl font-bold text-gray-800">
                Pending Requests
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {donations.length} donation requests available
              </p>
            </div>

            <button
              onClick={fetchDonations}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white">

            <Loader2
              size={38}
              className="animate-spin text-red-600"
            />

            <p className="mt-4 text-sm font-medium text-gray-500">
              Loading donation requests...
            </p>

          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-10 text-center">

            <AlertCircle
              size={40}
              className="mx-auto text-red-600"
            />

            <h3 className="mt-4 text-lg font-bold text-red-700">
              Failed to Load Requests
            </h3>

            <p className="mt-2 text-sm text-red-600">
              {error}
            </p>

            <button
              onClick={fetchDonations}
              className="mt-5 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Try Again
            </button>

          </div>
        )}

        {/* Empty State */}
        {!loading && !error && donations.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white px-5 py-16 text-center">

            <Droplet
              size={45}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-4 text-xl font-bold text-gray-800">
              No Pending Requests
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              There are currently no pending blood donation requests.
            </p>

          </div>
        )}

        {/* Donation Cards */}
        {!loading && !error && donations.length > 0 && (

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">

            {donations.map((donation) => (

              <div
                key={donation._id}
                className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >

                {/* Card Header */}
                <div className="flex items-center justify-between border-b border-gray-100 bg-red-50 px-5 py-4">

                  <div className="flex items-center gap-3">

                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">

                      <Droplet
                        size={25}
                        className="fill-red-600 text-red-600"
                      />

                    </div>

                    <div>
                      <p className="text-xs font-medium text-gray-500">
                        Blood Group
                      </p>

                      <h3 className="text-2xl font-bold text-red-600">
                        {donation.bloodGroup}
                      </h3>
                    </div>

                  </div>

                  <span className="rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                    Pending
                  </span>

                </div>

                {/* Card Body */}
                <div className="space-y-4 p-5">

                  {/* Recipient Name */}
                  <div>
                    <p className="text-xs font-medium text-gray-400">
                      Recipient Name
                    </p>

                    <h3 className="mt-1 text-lg font-bold text-gray-800">
                      {donation.recipientName}
                    </h3>
                  </div>

                  {/* Location */}
                  <div className="flex items-start gap-3">

                    <MapPin
                      size={19}
                      className="mt-0.5 shrink-0 text-red-500"
                    />

                    <div>
                      <p className="text-xs font-medium text-gray-400">
                        Location
                      </p>

                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {donation.recipientUpazila},{" "}
                        {donation.recipientDistrict}
                      </p>
                    </div>

                  </div>

                  {/* Hospital */}
                  {donation.hospitalName && (
                    <div className="flex items-start gap-3">

                      <Hospital
                        size={19}
                        className="mt-0.5 shrink-0 text-red-500"
                      />

                      <div>
                        <p className="text-xs font-medium text-gray-400">
                          Hospital
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-700">
                          {donation.hospitalName}
                        </p>
                      </div>

                    </div>
                  )}

                  {/* Date */}
                  <div className="flex items-center gap-3">

                    <CalendarDays
                      size={19}
                      className="text-red-500"
                    />

                    <div>
                      <p className="text-xs font-medium text-gray-400">
                        Donation Date
                      </p>

                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {formatDate(donation.donationDate)}
                      </p>
                    </div>

                  </div>

                  {/* Time */}
                  <div className="flex items-center gap-3">

                    <Clock
                      size={19}
                      className="text-red-500"
                    />

                    <div>
                      <p className="text-xs font-medium text-gray-400">
                        Donation Time
                      </p>

                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {donation.donationTime || "Not specified"}
                      </p>
                    </div>

                  </div>

                </div>

                {/* Card Footer */}
                <div className="border-t border-gray-100 p-5">

                  <Link
                    href={`/donation-requests/${donation._id}`}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                  >
                    <Eye size={18} />
                    View Details
                  </Link>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>
    </main>
  );
}