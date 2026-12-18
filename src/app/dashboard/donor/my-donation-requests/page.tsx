"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Eye,
  Pencil,
  Trash2,
  CheckCircle,
  XCircle,
  Droplet,
  Loader2,
  CalendarDays,
  Clock,
  MapPin,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";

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

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  inprogress: "bg-blue-100 text-blue-700",
  done: "bg-green-100 text-green-700",
  canceled: "bg-red-100 text-red-700",
};

export default function MyDonationRequestsPage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const [selectedRequest, setSelectedRequest] =
    useState<DonationRequest | null>(null);

  const [deleting, setDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Fetch donation requests
  useEffect(() => {
    if (isPending || !user?.email) return;

    let isMounted = true;

    const fetchRequests = async () => {
      try {
        if (!API_URL) {
          throw new Error("API URL is not configured.");
        }

        const response = await fetch(
          `${API_URL}/donations/${encodeURIComponent(user.email!)}`
        );

        if (!response.ok) {
          throw new Error("Failed to load donation requests.");
        }

        const data = await response.json();

        if (isMounted) {
          setRequests(Array.isArray(data) ? data : data ? [data] : []);
        }
      } catch (error) {
        console.error(error);

        if (isMounted) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Something went wrong."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchRequests();

    return () => {
      isMounted = false;
    };
  }, [user?.email, isPending]);

  // Derived loading state
  const pageLoading = isPending || (!!user?.email && loading);

  // Filter requests
  const filteredRequests =
    filter === "all"
      ? requests
      : requests.filter((request) => request.status === filter);

  // Delete request
  const handleDelete = async () => {
    if (!selectedRequest) return;

    if (!API_URL) {
      toast.error("API URL is not configured.");
      return;
    }

    try {
      setDeleting(true);

      const response = await fetch(
        `${API_URL}/donations/${selectedRequest._id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete donation request.");
      }

      setRequests((prev) =>
        prev.filter((item) => item._id !== selectedRequest._id)
      );

      toast.success("Donation request deleted successfully.");
      setSelectedRequest(null);
    } catch (error) {
      console.error(error);

      toast.error(
        error instanceof Error ? error.message : "Delete failed."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Update status
  const handleStatusUpdate = async (
    id: string,
    status: "done" | "canceled"
  ) => {
    if (!API_URL) {
      toast.error("API URL is not configured.");
      return;
    }

    try {
      setUpdatingId(id);

      const response = await fetch(
        `${API_URL}/donations/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update donation status.");
      }

      setRequests((prev) =>
        prev.map((request) =>
          request._id === id ? { ...request, status } : request
        )
      );

      toast.success(`Request marked as ${status}.`);
    } catch (error) {
      console.error(error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Status update failed."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Loading
  if (pageLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-red-600" />
      </div>
    );
  }

  // Not logged in
  if (!user?.email) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Droplet className="h-12 w-12 text-red-500" />

        <h2 className="text-xl font-bold">Please login first</h2>

        <Link
          href="/login"
          className="rounded-lg bg-red-600 px-6 py-3 text-white"
        >
          Login
        </Link>
      </div>
    );
  }

  // Reusable action buttons
  const ActionButtons = ({
    request,
  }: {
    request: DonationRequest;
  }) => (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={`/donation-requests/${request._id}`}
        title="View"
        className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
      >
        <Eye size={17} />
      </Link>

      <Link
        href={`/dashboard/edit-donation-request/${request._id}`}
        title="Edit"
        className="rounded-lg bg-yellow-50 p-2 text-yellow-600 transition hover:bg-yellow-100"
      >
        <Pencil size={17} />
      </Link>

      <button
        onClick={() => setSelectedRequest(request)}
        title="Delete"
        className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
      >
        <Trash2 size={17} />
      </button>

      {request.status === "inprogress" && (
        <>
          <button
            onClick={() => handleStatusUpdate(request._id, "done")}
            disabled={updatingId === request._id}
            title="Mark as Done"
            className="rounded-lg bg-green-50 p-2 text-green-600 transition hover:bg-green-100 disabled:opacity-50"
          >
            <CheckCircle size={17} />
          </button>

          <button
            onClick={() => handleStatusUpdate(request._id, "canceled")}
            disabled={updatingId === request._id}
            title="Cancel Request"
            className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
          >
            <XCircle size={17} />
          </button>
        </>
      )}
    </div>
  );

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            My Donation Requests
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage all your blood donation requests.
          </p>
        </div>

        <Link
          href="/dashboard/donor/create-donation-request"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <Droplet size={18} />
          Create Donation Request
        </Link>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2">
        {["all", "pending", "inprogress", "done", "canceled"].map(
          (status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
                filter === status
                  ? "bg-red-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {status === "all" ? "All Requests" : status}
            </button>
          )
        )}
      </div>

      {/* Empty State */}
      {filteredRequests.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <Droplet className="mx-auto mb-4 h-12 w-12 text-red-400" />

          <h2 className="text-lg font-semibold text-gray-800">
            {requests.length === 0
              ? "You haven't created any donation requests yet."
              : "No requests found for this status."}
          </h2>

          {requests.length === 0 && (
            <Link
              href="/dashboard/donor/create-donation-request"
              className="mt-5 inline-block rounded-lg bg-red-600 px-5 py-3 text-white transition hover:bg-red-700"
            >
              Create Your First Request
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm lg:block">
            <table className="w-full table-fixed text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="w-[14%] px-3 py-4">Recipient</th>
                  <th className="w-[16%] px-3 py-4">Location</th>
                  <th className="w-[9%] px-3 py-4">Blood</th>
                  <th className="w-[14%] px-3 py-4">Date & Time</th>
                  <th className="w-[11%] px-3 py-4">Status</th>
                  <th className="w-[16%] px-3 py-4">Donor</th>
                  <th className="w-[20%] px-3 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredRequests.map((request) => (
                  <tr
                    key={request._id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="break-words px-3 py-4 font-semibold text-gray-800">
                      {request.recipientName}
                    </td>

                    <td className="break-words px-3 py-4 text-gray-600">
                      <div className="flex items-start gap-1">
                        <MapPin
                          size={14}
                          className="mt-0.5 shrink-0 text-red-500"
                        />
                        <span>
                          {request.recipientDistrict},{" "}
                          {request.recipientUpazila}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-4">
                      <span className="rounded-lg bg-red-50 px-2 py-1 font-bold text-red-600">
                        {request.bloodGroup}
                      </span>
                    </td>

                    <td className="break-words px-3 py-4 text-gray-600">
                      <div className="flex items-center gap-1">
                        <CalendarDays size={13} className="shrink-0" />
                        {request.donationDate}
                      </div>

                      <div className="mt-1 flex items-center gap-1 text-gray-500">
                        <Clock size={13} className="shrink-0" />
                        {request.donationTime}
                      </div>
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`inline-block rounded-full px-2 py-1 text-xs font-semibold capitalize ${
                          statusStyles[request.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {request.status}
                      </span>
                    </td>

                    <td className="break-all px-3 py-4">
                      {request.status === "inprogress" &&
                      request.donorName &&
                      request.donorEmail ? (
                        <>
                          <p className="font-medium text-gray-800">
                            {request.donorName}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {request.donorEmail}
                          </p>
                        </>
                      ) : (
                        <span className="text-gray-400">
                          Not available
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-4">
                      <ActionButtons request={request} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile and Tablet Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
            {filteredRequests.map((request) => (
              <div
                key={request._id}
                className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                      <Droplet size={22} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="break-words font-bold text-gray-900">
                        {request.recipientName}
                      </h3>

                      <p className="text-xs text-gray-500">
                        Recipient
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                      statusStyles[request.status] ||
                      "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {request.status}
                  </span>
                </div>

                {/* Card Information */}
                <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-gray-400">Blood Group</p>
                    <p className="mt-1 font-bold text-red-600">
                      {request.bloodGroup}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Location</p>
                    <p className="mt-1 flex items-start gap-1 break-words font-medium text-gray-700">
                      <MapPin
                        size={14}
                        className="mt-0.5 shrink-0 text-red-500"
                      />
                      {request.recipientDistrict},{" "}
                      {request.recipientUpazila}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Donation Date</p>
                    <p className="mt-1 flex items-center gap-1 font-medium text-gray-700">
                      <CalendarDays size={14} />
                      {request.donationDate}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Donation Time</p>
                    <p className="mt-1 flex items-center gap-1 font-medium text-gray-700">
                      <Clock size={14} />
                      {request.donationTime}
                    </p>
                  </div>
                </div>

                {/* Donor Information */}
                {request.status === "inprogress" && (
                  <div className="mt-4 rounded-lg bg-blue-50 p-3">
                    <p className="mb-1 text-xs font-semibold text-blue-700">
                      Donor Information
                    </p>

                    {request.donorName && request.donorEmail ? (
                      <>
                        <p className="text-sm font-medium text-gray-800">
                          {request.donorName}
                        </p>

                        <p className="break-all text-xs text-gray-600">
                          {request.donorEmail}
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-gray-500">
                        Donor information not available.
                      </p>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="mt-4 border-t border-gray-100 pt-4">
                  <p className="mb-2 text-xs font-semibold text-gray-500">
                    Manage Request
                  </p>

                  <ActionButtons request={request} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Total Requests */}
      {requests.length > 0 && (
        <p className="text-sm text-gray-500">
          Showing {filteredRequests.length} of {requests.length} requests
        </p>
      )}

      {/* Delete Confirmation Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <AlertCircle size={25} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              Delete Donation Request?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to delete the donation request for{" "}
              <strong className="text-gray-800">
                {selectedRequest.recipientName}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setSelectedRequest(null)}
                disabled={deleting}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {deleting && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}