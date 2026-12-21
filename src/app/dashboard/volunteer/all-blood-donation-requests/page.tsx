"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";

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
  pending: "bg-yellow-100 text-yellow-700",
  inprogress: "bg-blue-100 text-blue-700",
  done: "bg-green-100 text-green-700",
  canceled: "bg-red-100 text-red-700",
};

export default function AllBloodDonationRequestPage() {
  const { data: session } = useSession();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 8;

  // Fetch All Donation Requests
  const fetchRequests = useCallback(async (silent = false) => {
    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(`${API_URL}/donations`, {
        cache: "no-store",
      });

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

      const response = await fetch(
        `${API_URL}/donations/${request._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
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

  return (
    <div className="min-h-screen space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white sm:text-3xl">
            All Blood Donation Requests
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Manage donation request status and help save lives.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchRequests();
          }}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Requests
              </p>
              <h2 className="mt-2 text-3xl font-bold text-gray-800 dark:text-white">
                {totalRequests}
              </h2>
            </div>

            <div className="rounded-lg bg-red-100 p-3 text-red-600">
              <Droplet size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Pending
              </p>
              <h2 className="mt-2 text-3xl font-bold text-yellow-600">
                {pendingRequests}
              </h2>
            </div>

            <div className="rounded-lg bg-yellow-100 p-3 text-yellow-600">
              <Clock size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                In Progress
              </p>
              <h2 className="mt-2 text-3xl font-bold text-blue-600">
                {inprogressRequests}
              </h2>
            </div>

            <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
              <RefreshCw size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Completed
              </p>
              <h2 className="mt-2 text-3xl font-bold text-green-600">
                {completedRequests}
              </h2>
            </div>

            <div className="rounded-lg bg-green-100 p-3 text-green-600">
              <Droplet size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search name, blood group, district..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-red-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            />
          </div>

          <div className="relative">
            <Filter
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-red-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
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
            <Loader2 size={35} className="animate-spin text-red-600" />
          </div>
        ) : paginatedRequests.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-6 text-center dark:border-gray-700 dark:bg-gray-900">
            <AlertCircle size={45} className="text-gray-400" />

            <h3 className="mt-4 text-lg font-semibold text-gray-700 dark:text-white">
              No Donation Requests Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              No requests match your search or filter.
            </p>
          </div>
        ) : (
          paginatedRequests.map((request) => (
            <div
              key={request._id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-700 dark:bg-gray-900"
            >
              {/* Card Header */}
              <div className="flex flex-col justify-between gap-3 border-b border-gray-100 pb-4 dark:border-gray-700 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-lg font-bold text-red-600">
                    {request.bloodGroup || "N/A"}
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white">
                      {request.recipientName}
                    </h3>

                    <p className="text-sm text-gray-500">
                      Requested by {request.requesterName}
                    </p>
                  </div>
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    statusStyles[request.status] ||
                    "bg-gray-100 text-gray-600"
                  }`}
                >
                  {request.status === "inprogress"
                    ? "In Progress"
                    : request.status}
                </span>
              </div>

              {/* Card Details */}
              <div className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex items-start gap-2">
                  <MapPin size={18} className="mt-0.5 text-red-500" />

                  <div>
                    <p className="text-xs text-gray-500">Location</p>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      {request.recipientUpazila},{" "}
                      {request.recipientDistrict}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Hospital size={18} className="mt-0.5 text-red-500" />

                  <div>
                    <p className="text-xs text-gray-500">Hospital</p>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      {request.hospitalName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin size={18} className="mt-0.5 text-red-500" />

                  <div>
                    <p className="text-xs text-gray-500">Full Address</p>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      {request.fullAddress}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <CalendarDays
                    size={18}
                    className="mt-0.5 text-red-500"
                  />

                  <div>
                    <p className="text-xs text-gray-500">Donation Date</p>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      {request.donationDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Clock size={18} className="mt-0.5 text-red-500" />

                  <div>
                    <p className="text-xs text-gray-500">Donation Time</p>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      {request.donationTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Mail size={18} className="mt-0.5 text-red-500" />

                  <div>
                    <p className="text-xs text-gray-500">Requester Email</p>
                    <p className="break-all text-sm font-medium text-gray-700 dark:text-gray-200">
                      {request.requesterEmail}
                    </p>
                  </div>
                </div>
              </div>

              {/* Request Message */}
              {request.requestMessage && (
                <div className="mb-4 rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                  <p className="mb-1 text-xs font-semibold text-gray-500">
                    Request Message
                  </p>

                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {request.requestMessage}
                  </p>
                </div>
              )}

              {/* Donor Information */}
              {request.donorEmail && (
                <div className="mb-4 flex flex-col gap-2 rounded-lg bg-blue-50 p-3 dark:bg-blue-950/30 sm:flex-row sm:items-center">
                  <User size={18} className="text-blue-600" />

                  <div>
                    <p className="text-xs text-blue-600">
                      Assigned Donor / Volunteer
                    </p>

                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      {request.donorName || "N/A"}
                    </p>

                    <p className="text-xs text-gray-500">
                      {request.donorEmail}
                    </p>
                  </div>
                </div>
              )}

              {/* Volunteer Status Update Only */}
              <div className="flex flex-col justify-between gap-3 border-t border-gray-100 pt-4 dark:border-gray-700 sm:flex-row sm:items-center">
                <div>
                  <p className="mb-1 text-xs font-medium text-gray-500">
                    Update Donation Status
                  </p>

                  <p className="text-xs text-gray-400">
                    You can only update the donation status.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {updatingId === request._id && (
                    <Loader2
                      size={18}
                      className="animate-spin text-red-600"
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
                    className="w-full min-w-[160px] rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 outline-none transition focus:border-red-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-white sm:w-auto"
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
        <div className="flex flex-col items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900 sm:flex-row">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-800 dark:text-white">
              {startIndex + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-gray-800 dark:text-white">
              {Math.min(startIndex + itemsPerPage, filteredRequests.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-800 dark:text-white">
              {filteredRequests.length}
            </span>{" "}
            requests
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((page) => page - 1)}
              disabled={currentPage === 1}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <ChevronLeft size={19} />
            </button>

            <span className="px-3 text-sm font-medium text-gray-700 dark:text-gray-300">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((page) => page + 1)}
              disabled={currentPage === totalPages}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}