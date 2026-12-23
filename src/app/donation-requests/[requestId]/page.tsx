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
        <div className="flex min-h-screen items-center justify-center bg-[#090909]">
          <Loader2 className="animate-spin text-red-500" size={38} />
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
    "w-full rounded-xl border border-gray-700 bg-[#1b1b1b] px-4 py-3 text-sm text-gray-200 outline-none";

  // Authentication Loading
  if (sessionLoading || (!user && !sessionLoading)) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#090909]">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-red-500" size={38} />
          <p className="mt-4 text-sm text-gray-400">
            Checking authentication...
          </p>
        </div>
      </div>
    );
  }

  // Donation Loading
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#090909]">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-red-500" size={38} />
          <p className="mt-4 text-sm text-gray-400">
            Loading donation details...
          </p>
        </div>
      </div>
    );
  }

  // Error State
  if (error || !donation) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#090909] px-4">
        <div className="max-w-md rounded-2xl border border-red-900/40 bg-[#151515] p-8 text-center">
          <AlertCircle className="mx-auto text-red-500" size={42} />

          <h2 className="mt-4 text-xl font-bold text-white">
            Donation Request Not Found
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            {error || "This donation request could not be found."}
          </p>

          <Link
            href="/donation-requests"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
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
    <main className="min-h-screen bg-[#090909] px-4 py-10 text-gray-200 sm:px-6">
      <div className="mx-auto max-w-5xl">

        {/* Back Button */}
        <Link
          href="/donation-requests"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-gray-400 transition hover:text-red-500"
        >
          <ArrowLeft size={18} />
          Back to Donation Requests
        </Link>

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Droplet
                size={22}
                className="fill-red-600 text-red-600"
              />
              <span className="text-sm font-bold uppercase tracking-widest text-red-500">
                BloodLink
              </span>
            </div>

            <h1 className="text-3xl font-black text-white sm:text-4xl">
              Donation Request Details
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Complete information about this blood donation request.
            </p>
          </div>

          <span
            className={`rounded-full border px-4 py-2 text-sm font-bold capitalize ${
              donation.status === "pending"
                ? "border-yellow-500/30 bg-yellow-500/10 text-yellow-400"
                : donation.status === "inprogress"
                  ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
                  : donation.status === "done"
                    ? "border-green-500/30 bg-green-500/10 text-green-400"
                    : "border-red-500/30 bg-red-500/10 text-red-400"
            }`}
          >
            {donation.status}
          </span>
        </div>

        {/* Blood Group Card */}
        <div className="mb-8 flex flex-col items-center justify-between gap-6 rounded-2xl border border-red-900/30 bg-gradient-to-r from-red-950/50 to-[#171717] p-7 sm:flex-row">
          <div>
            <p className="text-sm font-semibold text-gray-400">
              Required Blood Group
            </p>

            <h2 className="mt-2 text-5xl font-black text-red-500">
              {donation.bloodGroup}
            </h2>

            <p className="mt-3 text-sm text-gray-400">
              Blood needed for {donation.recipientName}
            </p>
          </div>

          <div className="flex h-24 w-24 items-center justify-center rounded-full border border-red-500/30 bg-red-600/10">
            <Droplet
              size={52}
              className="fill-red-600 text-red-600"
            />
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid gap-6 md:grid-cols-2">

          {/* Recipient Information */}
          <section className="rounded-2xl border border-[#292929] bg-[#151515] p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-red-600/10 p-3">
                <User className="text-red-500" size={22} />
              </div>

              <h2 className="text-lg font-bold text-white">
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
          <section className="rounded-2xl border border-[#292929] bg-[#151515] p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-red-600/10 p-3">
                <CalendarDays className="text-red-500" size={22} />
              </div>

              <h2 className="text-lg font-bold text-white">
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
          <section className="rounded-2xl border border-[#292929] bg-[#151515] p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-red-600/10 p-3">
                <Mail className="text-red-500" size={22} />
              </div>

              <h2 className="text-lg font-bold text-white">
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
          <section className="rounded-2xl border border-[#292929] bg-[#151515] p-6">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-red-600/10 p-3">
                <MessageSquare className="text-red-500" size={22} />
              </div>

              <h2 className="text-lg font-bold text-white">
                Request Message
              </h2>
            </div>

            <p className="whitespace-pre-wrap text-sm leading-7 text-gray-400">
              {donation.requestMessage || "No additional message provided."}
            </p>
          </section>
        </div>

        {/* Existing Donor Information */}
        {donation.status === "inprogress" && (
          <section className="mt-6 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
              <HeartHandshake className="text-blue-400" />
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
        <div className="mt-8 rounded-2xl border border-[#292929] bg-[#151515] p-6 text-center sm:p-8">

          {isPending && !isOwnRequest ? (
            <>
              <HeartHandshake
                size={42}
                className="mx-auto text-red-500"
              />

              <h2 className="mt-4 text-xl font-bold text-white">
                Become a Life Saver!
              </h2>

              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-400">
                Your donation can save someone&apos;s life. Confirm your
                willingness to donate blood for this request.
              </p>

              <button
                onClick={() => setShowModal(true)}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-8 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-red-950/30 transition hover:-translate-y-0.5 hover:bg-red-700"
              >
                <HeartHandshake size={19} />
                Donate Now
              </button>
            </>
          ) : isPending && isOwnRequest ? (
            <div className="flex flex-col items-center">
              <AlertCircle size={42} className="text-yellow-500" />

              <h2 className="mt-4 text-xl font-bold text-white">
                This Is Your Own Request
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                You cannot donate to a blood donation request created by yourself.
                Another donor needs to respond.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <CheckCircle size={42} className="text-green-500" />

              <h2 className="mt-4 text-xl font-bold text-white">
                {donation.status === "inprogress"
                  ? "A Donor Has Already Responded"
                  : donation.status === "done"
                    ? "Donation Completed"
                    : "Donation Request Cancelled"}
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                This donation request is no longer accepting donors.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Donate Confirmation Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 px-4 py-8 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl border border-[#333333] bg-[#151515] p-6 shadow-2xl sm:p-8">

            {/* Close Button */}
            <button
              onClick={() => setShowModal(false)}
              disabled={submitting}
              className="absolute right-5 top-5 rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>

            <div className="mb-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-600/10">
                <HeartHandshake size={32} className="text-red-500" />
              </div>

              <h2 className="mt-4 text-2xl font-black text-white">
                Confirm Your Donation
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                Please verify your information before confirming.
              </p>
            </div>

            <form onSubmit={handleDonate} className="space-y-5">

              {/* Donor Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-300">
                  Donor Name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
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
                <label className="mb-2 block text-sm font-semibold text-gray-300">
                  Donor Email
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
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
              <div className="flex gap-3 rounded-xl border border-green-500/20 bg-green-500/5 p-4">
                <ShieldCheck
                  size={20}
                  className="shrink-0 text-green-500"
                />

                <p className="text-xs leading-6 text-gray-400">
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
                  className="flex-1 rounded-xl border border-gray-700 px-5 py-3 text-sm font-bold text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || !user?.name || !user?.email}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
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
      <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
        {label}
      </p>

      <div className="flex items-start gap-2 text-sm font-medium text-gray-200">
        {icon && (
          <span className="mt-0.5 shrink-0 text-red-500">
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