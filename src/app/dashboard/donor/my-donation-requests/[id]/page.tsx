"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  ArrowLeft,
  Droplet,
  MapPin,
  CalendarDays,
  Clock,
  Hospital,
  User,
  Mail,
  MessageSquare,
  Loader2,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock3,
} from "lucide-react";

import { toast } from "sonner";

interface DonationRequest {
  _id: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: "pending" | "inprogress" | "done" | "canceled";
  donorName?: string;
  donorEmail?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const statusStyles = {
  pending: {
    label: "Pending",
    color: "bg-yellow-100 text-yellow-700 border-yellow-200",
    icon: Clock3,
  },
  inprogress: {
    label: "In Progress",
    color: "bg-blue-100 text-blue-700 border-blue-200",
    icon: Droplet,
  },
  done: {
    label: "Completed",
    color: "bg-green-100 text-green-700 border-green-200",
    icon: CheckCircle,
  },
  canceled: {
    label: "Canceled",
    color: "bg-red-100 text-red-700 border-red-200",
    icon: XCircle,
  },
};

export default function DonationRequestDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;

    let isMounted = true;

    const fetchDonationDetails = async () => {
      try {
        if (!API_URL) {
          throw new Error("API URL is not configured.");
        }

        const response = await fetch(
          `${API_URL}/donation-details/${encodeURIComponent(id)}`,
          {
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load donation details."
          );
        }

        if (isMounted) {
          setRequest(data);
          setError(false);
        }
      } catch (err) {
        console.error("Donation Details Error:", err);

        if (isMounted) {
          setError(true);

          toast.error(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDonationDetails();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-red-600" />
          <p className="text-sm font-medium text-gray-500">
            Loading donation details...
          </p>
        </div>
      </div>
    );
  }

  // Error or Not Found
  if (error || !request) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
          <AlertCircle className="h-8 w-8 text-red-500" />
        </div>

        <h2 className="text-xl font-bold text-gray-900">
          Donation Request Not Found
        </h2>

        <p className="mt-2 max-w-sm text-sm text-gray-500">
          The donation request you&apos;re looking for doesn&apos;t exist or
          could not be loaded.
        </p>

        <Link
          href="/dashboard/donor/my-donation-requests"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <ArrowLeft size={17} />
          Back to My Requests
        </Link>
      </div>
    );
  }

  const currentStatus =
    statusStyles[request.status] || statusStyles.pending;

  const StatusIcon = currentStatus.icon;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Back Button */}
      <Link
        href="/dashboard/donor/my-donation-requests"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-red-600"
      >
        <ArrowLeft size={18} />
        Back to My Requests
      </Link>

      {/* Header */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-red-600 to-rose-500 p-5 text-white sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                <Droplet size={26} />
              </div>

              <h1 className="text-2xl font-bold sm:text-3xl">
                Donation Request Details
              </h1>

              <p className="mt-2 text-sm text-red-100">
                Complete information about this blood donation request.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start rounded-xl bg-white/15 px-4 py-3 backdrop-blur-sm">
              <Droplet size={28} />

              <div>
                <p className="text-xs text-red-100">
                  Blood Group
                </p>

                <p className="text-2xl font-black">
                  {request.bloodGroup}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:px-7">
          <div>
            <p className="text-xs text-gray-400">
              Request ID
            </p>

            <p className="mt-1 break-all text-sm font-semibold text-gray-700">
              {request._id}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold ${currentStatus.color}`}
          >
            <StatusIcon size={15} />
            {currentStatus.label}
          </span>
        </div>

        <div className="space-y-7 p-5 sm:p-7">
          {/* Recipient Information */}
          <section>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <User size={20} />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Recipient Information
                </h2>

                <p className="text-xs text-gray-400">
                  Patient and recipient details
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoCard
                label="Recipient Name"
                value={request.recipientName}
              />

              <InfoCard
                label="Blood Group"
                value={request.bloodGroup}
                highlight
              />

              <InfoCard
                label="District"
                value={request.recipientDistrict}
              />

              <InfoCard
                label="Upazila"
                value={request.recipientUpazila}
              />
            </div>
          </section>

          {/* Hospital Information */}
          <section className="border-t border-gray-100 pt-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Hospital size={20} />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Hospital & Location
                </h2>

                <p className="text-xs text-gray-400">
                  Donation location details
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <InfoCard
                label="Hospital Name"
                value={request.hospitalName}
              />

              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-gray-500">
                  <MapPin size={16} />

                  <span className="text-xs font-semibold">
                    Full Address
                  </span>
                </div>

                <p className="break-words text-sm font-medium leading-6 text-gray-800">
                  {request.fullAddress || "Not provided"}
                </p>
              </div>
            </div>
          </section>

          {/* Donation Schedule */}
          <section className="border-t border-gray-100 pt-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <CalendarDays size={20} />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Donation Schedule
                </h2>

                <p className="text-xs text-gray-400">
                  Requested donation date and time
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoCard
                label="Donation Date"
                value={request.donationDate}
                icon={<CalendarDays size={17} />}
              />

              <InfoCard
                label="Donation Time"
                value={request.donationTime}
                icon={<Clock size={17} />}
              />
            </div>
          </section>

          {/* Request Message */}
          <section className="border-t border-gray-100 pt-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <MessageSquare size={20} />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Request Message
                </h2>

                <p className="text-xs text-gray-400">
                  Additional information from requester
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
                {request.requestMessage || "No additional message provided."}
              </p>
            </div>
          </section>

          {/* Requester Information */}
          <section className="border-t border-gray-100 pt-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <User size={20} />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Requester Information
                </h2>

                <p className="text-xs text-gray-400">
                  Information about the person who created this request
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoCard
                label="Requester Name"
                value={request.requesterName}
              />

              <InfoCard
                label="Requester Email"
                value={request.requesterEmail}
                icon={<Mail size={17} />}
              />
            </div>
          </section>

          {/* Donor Information */}
          {request.status === "inprogress" && (
            <section className="border-t border-gray-100 pt-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Droplet size={20} />
                </div>

                <div>
                  <h2 className="font-bold text-gray-900">
                    Donor Information
                  </h2>

                  <p className="text-xs text-gray-400">
                    Information about the assigned donor
                  </p>
                </div>
              </div>

              {request.donorName || request.donorEmail ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InfoCard
                    label="Donor Name"
                    value={request.donorName || "Not available"}
                  />

                  <InfoCard
                    label="Donor Email"
                    value={request.donorEmail || "Not available"}
                    icon={<Mail size={17} />}
                  />
                </div>
              ) : (
                <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
                  Donor information is not available yet.
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Bottom Back Button */}
      <div className="flex justify-end">
        <Link
          href="/dashboard/donor/my-donation-requests"
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <ArrowLeft size={17} />
          Back to My Requests
        </Link>
      </div>
    </div>
  );
}

// Reusable Information Card
function InfoCard({
  label,
  value,
  icon,
  highlight = false,
}: {
  label: string;
  value?: string;
  icon?: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-gray-100 bg-gray-50 p-4">
      <p className="mb-2 text-xs font-medium text-gray-400">
        {label}
      </p>

      <div className="flex items-center gap-2">
        {icon && (
          <span className="shrink-0 text-gray-400">
            {icon}
          </span>
        )}

        <p
          className={`break-words text-sm font-semibold ${
            highlight ? "text-red-600" : "text-gray-800"
          }`}
        >
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}
