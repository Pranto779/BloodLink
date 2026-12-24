"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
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
  X,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { useSession } from "@/lib/auth-client";
import {
  getDonationDetails,
  updateDonationStatusEncoded,
} from "@/services/donations.service";

interface Donation {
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
  createdAt?: string;
}

export default function DonationDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FFF8F8] dark:bg-[#18181B]">
          <Loader2 className="animate-spin text-[#DC2626]" size={36} />
        </div>
      }
    >
      <DonationDetailsContent />
    </Suspense>
  );
}

function DonationDetailsContent() {
  const params = useParams();
  const router = useRouter();

  const requestId = params.requestId as string;

  const { data: session, isPending: sessionLoading } = useSession();

  const user = session?.user;

  const [donation, setDonation] = useState<Donation | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Protect private route
  useEffect(() => {
    if (sessionLoading) return;

    if (!user) {
      router.replace("/login");
    }
  }, [sessionLoading, user, router]);

  // Get Donation Details
  useEffect(() => {
    if (sessionLoading || !user || !requestId) return;

    const fetchDonationDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDonationDetails(requestId);

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load donation details."
          );
        }

        const donationData = result.data || result.donation || result;

        setDonation(donationData);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDonationDetails();
  }, [sessionLoading, user, requestId]);

  // Confirm Donation
  const handleDonate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!user || !donation) return;

    // Prevent donating to own request
    if (
      user.email?.trim().toLowerCase() ===
      donation.requesterEmail?.trim().toLowerCase()
    ) {
      toast.error("You cannot donate to your own request!");
      setShowModal(false);
      return;
    }

    if (donation.status !== "pending") {
      toast.error("This donation request is no longer available.");
      setShowModal(false);
      return;
    }

    try {
      setSubmitting(true);

      const response = await updateDonationStatusEncoded(
        requestId,
        {
          status: "inprogress",
          donorName: user.name,
          donorEmail: user.email,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to confirm donation."
        );
      }

      setDonation((prev) =>
        prev
          ? {
              ...prev,
              status: "inprogress",
              donorName: user.name,
              donorEmail: user.email,
            }
          : null
      );

      setShowModal(false);

      toast.success("Thank you! You are now a donor for this request.");

      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formattedDate = (date: string) => {
    if (!date) return "Not provided";

    return new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const inputClass =
    "h-12 w-full rounded-xl border border-input bg-muted/40 px-4 py-3 text-sm font-medium text-zinc-800 outline-none dark:text-zinc-100";

  // Authentication Loading
  if (sessionLoading || (!user && !sessionLoading)) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FFF8F8] dark:bg-[#18181B]">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-[#DC2626]" size={36} />
          <p className="mt-4 text-sm text-muted-foreground">
            Checking authentication...
          </p>
        </div>
      </div>
    );
  }

  // Donation Loading
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FFF8F8] dark:bg-[#18181B]">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-[#DC2626]" size={36} />
          <p className="mt-4 text-sm text-muted-foreground">
            Loading donation details...
          </p>
        </div>
      </div>
    );
  }

  // Error State
  if (error || !donation) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FFF8F8] px-4 dark:bg-[#18181B]">
        <div className="max-w-md rounded-3xl border border-border bg-white p-8 text-center shadow-xl shadow-zinc-950/5 dark:bg-card">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-[#DC2626] dark:bg-red-950/35">
            <AlertCircle size={28} />
          </div>

          <h2 className="mt-4 text-xl font-bold text-zinc-900 dark:text-white">
            Donation Request Not Found
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            {error || "This donation request could not be found."}
          </p>

          <Link
            href="/donation-requests"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 py-3 text-sm font-bold text-white shadow-md shadow-red-600/20 transition hover:opacity-95"
          >
            <ArrowLeft size={17} />
            Back to Requests
          </Link>
        </div>
      </div>
    );
  }

  const isPending = donation.status === "pending";

  // Check whether the logged-in user created this request
  const isOwnRequest =
    user?.email?.trim().toLowerCase() ===
    donation.requesterEmail?.trim().toLowerCase();

  return (
    <main className="min-h-[calc(100vh-72px)] flex-1 bg-[#FFF8F8] px-4 py-8 text-foreground sm:px-6 sm:py-10 dark:bg-[#18181B]">
      <div className="mx-auto max-w-5xl">

        {/* Back Button */}
        <Link
          href="/donation-requests"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-[#DC2626]"
        >
          <ArrowLeft size={17} />
          Back to Donation Requests
        </Link>

        {/* Header */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2.5 flex items-center gap-2">
              <Droplet
                size={19}
                className="fill-[#DC2626] text-[#DC2626]"
              />
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#DC2626]">
                BloodLink
              </span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-4xl dark:text-white">
              Donation Request Details
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Complete information about this blood donation request.
            </p>
          </div>

          <span
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold capitalize ${
              donation.status === "pending"
                ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/25 dark:text-amber-300"
                : donation.status === "inprogress"
                  ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/25 dark:text-blue-300"
                  : donation.status === "done"
                    ? "border-green-200 bg-green-50 text-green-700 dark:border-green-900/60 dark:bg-green-950/25 dark:text-green-300"
                    : "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/25 dark:text-red-300"
            }`}
          >
            {donation.status}
          </span>
        </div>

        {/* Blood Group Card */}
        <div className="mb-6 flex flex-col items-center justify-between gap-5 overflow-hidden rounded-3xl border border-red-100 bg-gradient-to-br from-white via-white to-red-50/70 p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_20px_45px_-36px_rgba(127,29,29,0.4)] sm:flex-row sm:p-7 dark:border-red-900/50 dark:from-card dark:via-card dark:to-red-950/20">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Required Blood Group
            </p>

            <h2 className="mt-1.5 text-5xl font-extrabold tracking-tight text-[#DC2626]">
              {donation.bloodGroup}
            </h2>

            <p className="mt-2.5 text-sm text-muted-foreground">
              Blood needed for{" "}
              <span className="font-semibold text-zinc-800 dark:text-zinc-100">
                {donation.recipientName}
              </span>
            </p>
          </div>

          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#FEE2E2] ring-1 ring-red-200/70 dark:bg-red-950/40 dark:ring-red-900/60">
            <Droplet size={40} className="fill-[#DC2626] text-[#DC2626]" />
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid gap-6 md:grid-cols-2">

          {/* Recipient Information */}
          <section className="rounded-2xl border border-border/90 bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:p-6 dark:bg-card">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <User size={20} />
              </div>

              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                Recipient Information
              </h2>
            </div>

            <div className="space-y-5">
              <DetailItem
                label="Recipient Name"
                value={donation.recipientName}
              />

              <DetailItem
                label="District"
                value={donation.recipientDistrict}
              />

              <DetailItem
                label="Upazila"
                value={donation.recipientUpazila}
              />

              <DetailItem
                label="Hospital Name"
                value={donation.hospitalName}
                icon={<Hospital size={17} />}
              />

              <DetailItem
                label="Full Address"
                value={donation.fullAddress}
                icon={<MapPin size={17} />}
              />
            </div>
          </section>

          {/* Donation Information */}
          <section className="rounded-2xl border border-border/90 bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:p-6 dark:bg-card">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <CalendarDays size={20} />
              </div>

              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                Donation Information
              </h2>
            </div>

            <div className="space-y-5">
              <DetailItem
                label="Blood Group"
                value={donation.bloodGroup}
                icon={<Droplet size={17} />}
              />

              <DetailItem
                label="Donation Date"
                value={formattedDate(donation.donationDate)}
                icon={<CalendarDays size={17} />}
              />

              <DetailItem
                label="Donation Time"
                value={donation.donationTime}
                icon={<Clock size={17} />}
              />

              <DetailItem
                label="Current Status"
                value={donation.status}
              />
            </div>
          </section>

          {/* Requester Information */}
          <section className="rounded-2xl border border-border/90 bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:p-6 dark:bg-card">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <Mail size={20} />
              </div>

              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                Requester Information
              </h2>
            </div>

            <div className="space-y-5">
              <DetailItem
                label="Requester Name"
                value={donation.requesterName}
              />

              <DetailItem
                label="Requester Email"
                value={donation.requesterEmail}
                icon={<Mail size={17} />}
              />
            </div>
          </section>

          {/* Request Message */}
          <section className="rounded-2xl border border-border/90 bg-white p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:p-6 dark:bg-card">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <MessageSquare size={20} />
              </div>

              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                Request Message
              </h2>
            </div>

            <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
              {donation.requestMessage || "No additional message provided."}
            </p>
          </section>
        </div>

        {/* Existing Donor Information */}
        {donation.status === "inprogress" && (
          <section className="mt-5 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-5 sm:p-6 dark:border-emerald-900/50 dark:bg-emerald-950/20">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-zinc-900 dark:text-white">
              <HeartHandshake className="text-[#16A34A]" size={20} />
              Donor Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <DetailItem
                label="Donor Name"
                value={donation.donorName || "Not available"}
              />

              <DetailItem
                label="Donor Email"
                value={donation.donorEmail || "Not available"}
              />
            </div>
          </section>
        )}

        {/* Donate Button */}
        <div className="mt-5 rounded-3xl border border-border/90 bg-white p-6 text-center shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:p-8 dark:bg-card">

          {isPending && !isOwnRequest ? (
            <>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <HeartHandshake size={28} />
              </div>

              <h2 className="mt-4 text-xl font-bold text-zinc-900 dark:text-white">
                Become a Life Saver!
              </h2>

              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                Your donation can save someone&apos;s life. Confirm your
                willingness to donate blood for this request.
              </p>

              <button
                onClick={() => setShowModal(true)}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-600/25"
              >
                <HeartHandshake size={18} />
                Donate Now
              </button>
            </>
          ) : isPending && isOwnRequest ? (
            <div className="flex flex-col items-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-300">
                <AlertCircle size={27} />
              </div>

              <h2 className="mt-4 text-xl font-bold text-zinc-900 dark:text-white">
                This Is Your Own Request
              </h2>

              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                You cannot donate to a blood donation request created by yourself.
                Another donor needs to respond.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-[#16A34A] dark:bg-green-950/30 dark:text-green-300">
                <CheckCircle size={27} />
              </div>

              <h2 className="mt-4 text-xl font-bold text-zinc-900 dark:text-white">
                {donation.status === "inprogress"
                  ? "A Donor Has Already Responded"
                  : donation.status === "done"
                    ? "Donation Completed"
                    : "Donation Request Cancelled"}
              </h2>

              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                This donation request is no longer accepting donors.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Donate Confirmation Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-zinc-950/55 px-4 py-8 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl shadow-zinc-950/25 sm:p-8 dark:bg-card">

            {/* Close Button */}
            <button
              onClick={() => setShowModal(false)}
              disabled={submitting}
              className="absolute top-4 right-4 rounded-xl p-2 text-muted-foreground transition hover:bg-red-50 hover:text-[#DC2626] dark:hover:bg-red-950/30"
              aria-label="Close modal"
            >
              <X size={19} />
            </button>

            <div className="mb-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <HeartHandshake size={27} />
              </div>

              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Confirm Your Donation
              </h2>

              <p className="mt-1.5 text-sm text-muted-foreground">
                Please verify your information before confirming.
              </p>
            </div>

            <form onSubmit={handleDonate} className="space-y-5">

              {/* Donor Name */}
              <div>
                <label className="mb-2 block text-[13px] font-semibold text-zinc-700 dark:text-zinc-200">
                  Donor Name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
                  />

                  <input
                    type="text"
                    value={user?.name || ""}
                    readOnly
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              {/* Donor Email */}
              <div>
                <label className="mb-2 block text-[13px] font-semibold text-zinc-700 dark:text-zinc-200">
                  Donor Email
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400"
                  />

                  <input
                    type="email"
                    value={user?.email || ""}
                    readOnly
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              {/* Privacy Notice */}
              <div className="flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <ShieldCheck
                  size={19}
                  className="mt-0.5 shrink-0 text-[#16A34A]"
                />

                <p className="text-xs leading-6 text-muted-foreground">
                  By confirming, you agree to donate blood for this
                  request. Your name and email will be shared with
                  the requester.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                  className="h-11 flex-1 rounded-xl border border-border bg-white px-5 text-sm font-semibold text-zinc-700 transition hover:border-red-200 hover:bg-red-50 disabled:opacity-50 dark:bg-card dark:text-zinc-200 dark:hover:bg-red-950/20"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || !user?.name || !user?.email}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 text-sm font-bold text-white shadow-md shadow-red-600/15 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Confirming...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={18} />
                      Confirm Donation
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

// Reusable Detail Item
function DetailItem({
  label,
  value,
  icon,
}: {
  label: string;
  value?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </p>

      <div className="flex items-start gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
        {icon && (
          <span className="mt-0.5 shrink-0 text-[#DC2626] dark:text-red-300">
            {icon}
          </span>
        )}

        <span className="break-words">
          {value || "Not provided"}
        </span>
      </div>
    </div>
  );
}