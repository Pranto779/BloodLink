"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  getDonations,
  updateDonationStatusUnencoded,
} from "@/services/donations.service";

import {
  Search,
  RefreshCw,
  Loader2,
  Droplet,
  MapPin,
  CalendarDays,
  Clock,
  Hospital,
  User,
  Mail,
  ChevronLeft,
  ChevronRight,
  Filter,
  AlertCircle,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const REFRESH_INTERVAL_MS = 15_000;

type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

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
  requestMessage?: string;
  status: DonationStatus;
  donorName?: string;
  donorEmail?: string;
  createdAt?: string;
}

const statusStyles: Record<DonationStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/70 ring-inset dark:bg-amber-950/30 dark:text-amber-300 dark:ring-amber-900/50",
  inprogress: "bg-blue-50 text-blue-700 ring-1 ring-blue-200/70 ring-inset dark:bg-blue-950/30 dark:text-blue-300 dark:ring-blue-900/50",
  done: "bg-emerald-50 text-[#16A34A] ring-1 ring-emerald-200/70 ring-inset dark:bg-emerald-950/30 dark:text-emerald-300 dark:ring-emerald-900/50",
  canceled: "bg-[#FEE2E2] text-[#B91C1C] ring-1 ring-red-200/70 ring-inset dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/50",
};

export default function AllBloodDonationRequestPage() {
  const { data: session } = useSession();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  // Fetch All Donation Requests
  const fetchRequests = useCallback(async (silent = false) => {
    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const response = await getDonations();

      if (!response.ok) {
        const result = (await response.json().catch(() => ({}))) as {
          message?: string;
        };

        throw new Error(result.message || "Failed to fetch donation requests");
      }

      const data = await response.json();

      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);

      if (!silent) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load donation requests"
        );
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  // Initial load + background refresh for live status updates
  useEffect(() => {
    // Initial data fetch for this view.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchRequests();

    const interval = window.setInterval(
      () => fetchRequests(true),
      REFRESH_INTERVAL_MS
    );

    const handleFocus = () => fetchRequests(true);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchRequests(true);
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchRequests]);

  // Update Donation Status
  const handleStatusUpdate = async (
    request: DonationRequest,
    newStatus: DonationStatus
  ) => {
    if (request.status === newStatus) return;

    if (!session?.user?.email) {
      toast.error("Volunteer information not found");
      return;
    }

    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      setUpdatingId(request._id);

      const body: {
        status: DonationStatus;
        donorName?: string;
        donorEmail?: string;
      } = {
        status: newStatus,
      };

      // When volunteer accepts a donation request
      if (newStatus === "inprogress") {
        body.donorName = session.user.name || "Volunteer";
        body.donorEmail = session.user.email;
      }

      const response = await updateDonationStatusUnencoded(
        request._id,
        body
      );

      const result = (await response.json().catch(() => ({}))) as {
        message?: string;
      };

      if (!response.ok) {
        throw new Error(result.message || "Status update failed");
      }

      setRequests((previousRequests) =>
        previousRequests.map((item) =>
          item._id === request._id
            ? {
                ...item,
                status: newStatus,
                ...(newStatus === "inprogress"
                  ? {
                      donorName: session.user.name || "Volunteer",
                      donorEmail: session.user.email,
                    }
                  : {}),
              }
            : item
        )
      );

      toast.success("Donation status updated successfully");
    } catch (error) {
      console.error(error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update donation status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Search and Filter
  const filteredRequests = requests.filter((request) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      request.recipientName?.toLowerCase().includes(search) ||
      request.requesterName?.toLowerCase().includes(search) ||
      request.requesterEmail?.toLowerCase().includes(search) ||
      request.bloodGroup?.toLowerCase().includes(search) ||
      request.recipientDistrict?.toLowerCase().includes(search) ||
      request.recipientUpazila?.toLowerCase().includes(search) ||
      request.hospitalName?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" || request.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;

  const paginatedRequests = filteredRequests.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Status Counts
  const totalRequests = requests.length;
  const pendingRequests = requests.filter(
    (request) => request.status === "pending"
  ).length;
  const inprogressRequests = requests.filter(
    (request) => request.status === "inprogress"
  ).length;
  const completedRequests = requests.filter(
    (request) => request.status === "done"
  ).length;

  const statCards = [
    {
      label: "Total Requests",
      value: totalRequests,
      icon: Droplet,
      valueClass: "text-zinc-900 dark:text-white",
      iconClass: "bg-[#FEE2E2] text-[#DC2626] ring-red-200/70 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60",
    },
    {
      label: "Pending",
      value: pendingRequests,
      icon: Clock,
      valueClass: "text-amber-600 dark:text-amber-300",
      iconClass: "bg-amber-50 text-amber-600 ring-amber-200/70 dark:bg-amber-950/30 dark:text-amber-300 dark:ring-amber-900/50",
    },
    {
      label: "In Progress",
      value: inprogressRequests,
      icon: RefreshCw,
      valueClass: "text-blue-600 dark:text-blue-300",
      iconClass: "bg-blue-50 text-blue-600 ring-blue-200/70 dark:bg-blue-950/30 dark:text-blue-300 dark:ring-blue-900/50",
    },
    {
      label: "Completed",
      value: completedRequests,
      icon: Droplet,
      valueClass: "text-[#16A34A] dark:text-emerald-300",
      iconClass: "bg-emerald-50 text-[#16A34A] ring-emerald-200/70 dark:bg-emerald-950/30 dark:text-emerald-300 dark:ring-emerald-900/50",
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#DC2626]">
            Volunteer Requests
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-3xl dark:text-white">
            All Blood Donation Requests
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage donation request status and help save lives.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchRequests();
          }}
          disabled={loading}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-xs font-bold text-zinc-700 shadow-xs transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] disabled:opacity-50 dark:text-zinc-200 dark:hover:bg-red-950/25"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-border/90 bg-card p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_18px_40px_-34px_rgba(127,29,29,0.28)] transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                    {stat.label}
                  </p>
                  <h2 className={`mt-2 text-3xl font-extrabold tracking-tight ${stat.valueClass}`}>
                    {stat.value}
                  </h2>
                </div>

                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ring-inset ${stat.iconClass}`}>
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and Filter */}
      <div className="rounded-2xl border border-border/90 bg-card p-4 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
            />

            <input
              type="text"
              placeholder="Search name, blood group, district..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="h-12 w-full rounded-xl border border-input bg-white pr-4 pl-10 text-sm font-medium text-zinc-900 shadow-xs outline-none transition-all placeholder:text-zinc-400 hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
            />
          </div>

          <div className="relative">
            <Filter
              size={17}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
            />

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-12 w-full appearance-none rounded-xl border border-input bg-white pr-4 pl-10 text-sm font-medium text-zinc-900 shadow-xs outline-none transition-all hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="inprogress">In Progress</option>
              <option value="done">Done</option>
              <option value="canceled">Canceled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Requests */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loader2 size={32} className="animate-spin text-[#DC2626]" />
          </div>
        ) : paginatedRequests.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-red-200/80 bg-card p-6 text-center dark:border-red-900/50">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
              <AlertCircle size={26} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-zinc-900 dark:text-white">
              No Donation Requests Found
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              No requests match your search or filter.
            </p>
          </div>
        ) : (
          paginatedRequests.map((request) => (
            <div
              key={request._id}
              className="rounded-2xl border border-border/90 bg-card p-5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] transition-all hover:border-red-200 hover:shadow-md dark:hover:border-red-900"
            >
              {/* Card Header */}
              <div className="flex flex-col justify-between gap-3 border-b border-border/80 pb-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FEE2E2] text-base font-extrabold text-[#B91C1C] ring-1 ring-red-200/70 ring-inset dark:bg-red-950/45 dark:text-red-300 dark:ring-red-900/60">
                    {request.bloodGroup || "N/A"}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-zinc-900 dark:text-white">
                      {request.recipientName}
                    </h3>

                    <p className="truncate text-sm text-muted-foreground">
                      Requested by {request.requesterName}
                    </p>
                  </div>
                </div>

                <span
                  className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                    statusStyles[request.status] ||
                    "bg-muted text-muted-foreground"
                  }`}
                >
                  {request.status === "inprogress"
                    ? "In Progress"
                    : request.status}
                </span>
              </div>

              {/* Card Details */}
              <div className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex items-start gap-2.5">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-[#DC2626] dark:text-red-300" />

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Location</p>
                    <p className="mt-0.5 break-words text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                      {request.recipientUpazila},{" "}
                      {request.recipientDistrict}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Hospital size={17} className="mt-0.5 shrink-0 text-[#DC2626] dark:text-red-300" />

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Hospital</p>
                    <p className="mt-0.5 break-words text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                      {request.hospitalName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-[#DC2626] dark:text-red-300" />

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Full Address</p>
                    <p className="mt-0.5 break-words text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                      {request.fullAddress}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <CalendarDays
                    size={17}
                    className="mt-0.5 shrink-0 text-[#DC2626] dark:text-red-300"
                  />

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Donation Date</p>
                    <p className="mt-0.5 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                      {request.donationDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock size={17} className="mt-0.5 shrink-0 text-[#DC2626] dark:text-red-300" />

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Donation Time</p>
                    <p className="mt-0.5 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                      {request.donationTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Mail size={17} className="mt-0.5 shrink-0 text-[#DC2626] dark:text-red-300" />

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Requester Email</p>
                    <p className="mt-0.5 break-all text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                      {request.requesterEmail}
                    </p>
                  </div>
                </div>
              </div>

              {/* Request Message */}
              {request.requestMessage && (
                <div className="mb-4 rounded-xl border border-border/80 bg-muted/40 p-3.5">
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                    Request Message
                  </p>

                  <p className="text-sm leading-6 text-zinc-700 dark:text-zinc-300">
                    {request.requestMessage}
                  </p>
                </div>
              )}

              {/* Donor Information */}
              {request.donorEmail && (
                <div className="mb-4 flex flex-col gap-2 rounded-xl border border-blue-200/70 bg-blue-50 p-3.5 dark:border-blue-900/50 dark:bg-blue-950/25 sm:flex-row sm:items-center">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
                    <User size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-blue-600 dark:text-blue-300">
                      Assigned Donor / Volunteer
                    </p>

                    <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                      {request.donorName || "N/A"}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {request.donorEmail}
                    </p>
                  </div>
                </div>
              )}

              {/* Volunteer Status Update Only */}
              <div className="flex flex-col justify-between gap-3 border-t border-border/80 pt-4 sm:flex-row sm:items-center">
                <div>
                  <p className="mb-1 text-xs font-bold text-zinc-700 dark:text-zinc-200">
                    Update Donation Status
                  </p>

                  <p className="text-xs text-muted-foreground">
                    You can only update the donation status.
                  </p>
                </div>

                <div className="flex w-full items-center gap-2 sm:w-auto">
                  {updatingId === request._id && (
                    <Loader2
                      size={17}
                      className="shrink-0 animate-spin text-[#DC2626]"
                    />
                  )}

                  <select
                    value={request.status}
                    disabled={updatingId === request._id}
                    onChange={(e) =>
                      handleStatusUpdate(
                        request,
                        e.target.value as DonationStatus
                      )
                    }
                    className="h-11 w-full min-w-0 rounded-xl border border-input bg-white px-3.5 text-sm font-semibold text-zinc-800 shadow-xs outline-none transition-all hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-[160px] dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
                  >
                    <option value="pending">Pending</option>
                    <option value="inprogress">In Progress</option>
                    <option value="done">Done</option>
                    <option value="canceled">Canceled</option>
                  </select>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {!loading && filteredRequests.length > 0 && (
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-border/90 bg-card p-4 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:flex-row">
          <p className="text-xs text-muted-foreground sm:text-sm">
            Showing{" "}
            <span className="font-bold text-zinc-800 dark:text-white">
              {startIndex + 1}
            </span>{" "}
            to{" "}
            <span className="font-bold text-zinc-800 dark:text-white">
              {Math.min(startIndex + itemsPerPage, filteredRequests.length)}
            </span>{" "}
            of{" "}
            <span className="font-bold text-zinc-800 dark:text-white">
              {filteredRequests.length}
            </span>{" "}
            requests
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((page) => page - 1)}
              disabled={currentPage === 1}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-red-950/25"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-3 text-xs font-bold text-zinc-700 sm:text-sm dark:text-zinc-300">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((page) => page + 1)}
              disabled={currentPage === totalPages}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-red-950/25"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}