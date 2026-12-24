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
import { getDonationDetails } from "@/services/donations.service";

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
    color: "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-900/50",
    icon: Clock3,
  },
  inprogress: {
    label: "In Progress",
    color: "bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-900/50",
    icon: Droplet,
  },
  done: {
    label: "Completed",
    color: "bg-emerald-50 text-[#16A34A] border-emerald-200/80 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-900/50",
    icon: CheckCircle,
  },
  canceled: {
    label: "Canceled",
    color: "bg-[#FEE2E2] text-[#B91C1C] border-red-200/80 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/50",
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

        const response = await getDonationDetails(id);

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
          <Loader2 className="h-9 w-9 animate-spin text-[#DC2626]" />
          <p className="text-sm font-medium text-muted-foreground">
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
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="h-8 w-8" />
        </div>

        <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Donation Request Not Found
        </h2>

        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          The donation request you&apos;re looking for doesn&apos;t exist or
          could not be loaded.
        </p>

        <Link
          href="/dashboard/donor/my-donation-requests"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 text-sm font-bold text-white shadow-md shadow-red-600/15 transition hover:opacity-95"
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
    <div className="mx-auto w-full max-w-5xl space-y-5">
      {/* Back Button */}
      <Link
        href="/dashboard/donor/my-donation-requests"
        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-[#DC2626] dark:hover:text-red-300"
      >
        <ArrowLeft size={17} />
        Back to My Requests
      </Link>

      {/* Header */}
      <div className="overflow-hidden rounded-3xl border border-border/90 bg-card shadow-[0_1px_2px_rgba(24,24,27,0.03),0_24px_55px_-42px_rgba(127,29,29,0.35)]">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#18181B] via-[#18181B] to-[#7F1D1D] p-5 text-white sm:p-7">
          <div className="pointer-events-none absolute -top-16 -right-10 h-44 w-44 rounded-full bg-red-500/20 blur-3xl" />
          <div className="brand-grid pointer-events-none absolute inset-0 opacity-20" />
          <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                <Droplet size={22} />
              </div>

              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-red-200">
                Donor Dashboard
              </p>

              <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Donation Request Details
              </h1>

              <p className="mt-2 text-sm text-zinc-300">
                Complete information about this blood donation request.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <Droplet size={24} className="text-red-200" />

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-300">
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 px-5 py-4 sm:px-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
              Request ID
            </p>

            <p className="mt-1 break-all font-mono text-xs font-semibold text-zinc-700 sm:text-sm dark:text-zinc-200">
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
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <User size={19} />
              </div>

              <div>
                <h2 className="font-bold tracking-tight text-zinc-900 dark:text-white">
                  Recipient Information
                </h2>

                <p className="text-xs text-muted-foreground">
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
          <section className="border-t border-border/80 pt-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-300">
                <Hospital size={19} />
              </div>

              <div>
                <h2 className="font-bold tracking-tight text-zinc-900 dark:text-white">
                  Hospital & Location
                </h2>

                <p className="text-xs text-muted-foreground">
                  Donation location details
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <InfoCard
                label="Hospital Name"
                value={request.hospitalName}
              />

              <div className="rounded-2xl border border-border/80 bg-muted/40 p-4">
                <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                  <MapPin size={16} />

                  <span className="text-[10px] font-bold uppercase tracking-wide">
                    Full Address
                  </span>
                </div>

                <p className="break-words text-sm font-medium leading-6 text-zinc-800 dark:text-zinc-100">
                  {request.fullAddress || "Not provided"}
                </p>
              </div>
            </div>
          </section>

          {/* Donation Schedule */}
          <section className="border-t border-border/80 pt-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <CalendarDays size={19} />
              </div>

              <div>
                <h2 className="font-bold tracking-tight text-zinc-900 dark:text-white">
                  Donation Schedule
                </h2>

                <p className="text-xs text-muted-foreground">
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
          <section className="border-t border-border/80 pt-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <MessageSquare size={19} />
              </div>

              <div>
                <h2 className="font-bold tracking-tight text-zinc-900 dark:text-white">
                  Request Message
                </h2>

                <p className="text-xs text-muted-foreground">
                  Additional information from requester
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-border/80 bg-muted/40 p-4">
              <p className="whitespace-pre-wrap break-words text-sm leading-7 text-zinc-700 dark:text-zinc-200">
                {request.requestMessage || "No additional message provided."}
              </p>
            </div>
          </section>

          {/* Requester Information */}
          <section className="border-t border-border/80 pt-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/30 dark:text-emerald-300">
                <User size={19} />
              </div>

              <div>
                <h2 className="font-bold tracking-tight text-zinc-900 dark:text-white">
                  Requester Information
                </h2>

                <p className="text-xs text-muted-foreground">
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
            <section className="border-t border-border/80 pt-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-300">
                  <Droplet size={19} />
                </div>

                <div>
                  <h2 className="font-bold tracking-tight text-zinc-900 dark:text-white">
                    Donor Information
                  </h2>

                  <p className="text-xs text-muted-foreground">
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
                <div className="rounded-2xl border border-blue-200/70 bg-blue-50 p-4 text-sm font-medium text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/25 dark:text-blue-300">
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
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 text-sm font-bold text-white shadow-md shadow-red-600/15 transition hover:opacity-95"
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
    <div className="min-w-0 rounded-2xl border border-border/80 bg-muted/40 p-4">
      <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>

      <div className="flex items-center gap-2">
        {icon && (
          <span className="shrink-0 text-muted-foreground">
            {icon}
          </span>
        )}

        <p
          className={`break-words text-sm font-bold ${
            highlight ? "text-[#DC2626] dark:text-red-300" : "text-zinc-800 dark:text-zinc-100"
          }`}
        >
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}
