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
  X,
  Save,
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

interface EditForm {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const REFRESH_INTERVAL_MS = 15_000;

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  inprogress: "bg-blue-100 text-blue-700",
  done: "bg-green-100 text-green-700",
  canceled: "bg-red-100 text-red-700",
};

const initialEditForm: EditForm = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  fullAddress: "",
  bloodGroup: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
};

export default function MyDonationRequestsPage() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const [selectedRequest, setSelectedRequest] =
    useState<DonationRequest | null>(null);

  const [editingRequest, setEditingRequest] =
    useState<DonationRequest | null>(null);

  const [editForm, setEditForm] = useState<EditForm>(initialEditForm);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Fetch Donation Requests
  useEffect(() => {
    if (isPending || !user?.email) return;

    let isMounted = true;
    let hasLoaded = false;

    const fetchRequests = async () => {
      try {
        if (!API_URL) {
          throw new Error("API URL is not configured.");
        }

        const response = await fetch(
          `${API_URL}/donations/${encodeURIComponent(user.email)}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Failed to load donation requests.");
        }

        const data: DonationRequest[] = await response.json();

        if (isMounted) {
          setRequests(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error(error);

        if (isMounted && !hasLoaded) {
          toast.error(
            error instanceof Error ? error.message : "Something went wrong."
          );
        }
      } finally {
        if (isMounted && !hasLoaded) {
          hasLoaded = true;
          setLoading(false);
        }
      }
    };

    fetchRequests();

    const interval = window.setInterval(
      fetchRequests,
      REFRESH_INTERVAL_MS
    );

    const handleFocus = () => fetchRequests();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchRequests();
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [user?.email, isPending]);

  const pageLoading = isPending || (!!user?.email && loading);

  const filteredRequests =
    filter === "all"
      ? requests
      : requests.filter((request) => request.status === filter);

  // Open Edit Modal
  const handleEdit = (request: DonationRequest) => {
    setEditingRequest(request);

    setEditForm({
      recipientName: request.recipientName || "",
      recipientDistrict: request.recipientDistrict || "",
      recipientUpazila: request.recipientUpazila || "",
      hospitalName: request.hospitalName || "",
      fullAddress: request.fullAddress || "",
      bloodGroup: request.bloodGroup || "",
      donationDate: request.donationDate || "",
      donationTime: request.donationTime || "",
      requestMessage: request.requestMessage || "",
    });
  };

  // Edit Form Change
  const handleEditChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update Request
  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingRequest) return;

    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      setSaving(true);

      const response = await fetch(
        `${API_URL}/donations/update/${editingRequest._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editForm),
        }
      );

      const json = (await response.json().catch(() => ({}))) as {
        message?: string;
      };

      if (!response.ok) {
        throw new Error(json.message || "Failed to update donation request.");
      }

      const updatedRequest = {
        ...editingRequest,
        ...editForm,
      };

      setRequests((prev) =>
        prev.map((request) =>
          request._id === editingRequest._id
            ? updatedRequest
            : request
        )
      );

      toast.success("Donation request updated successfully.");
      setEditingRequest(null);
      setEditForm(initialEditForm);
    } catch (error) {
      console.error(error);

      toast.error(
        error instanceof Error ? error.message : "Update failed."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete Request
  const handleDelete = async () => {
    if (!selectedRequest) return;

    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      setDeleting(true);

      const response = await fetch(
        `${API_URL}/donations/delete/${selectedRequest._id}`,
        { method: "DELETE" }
      );

      const json = (await response.json().catch(() => ({}))) as {
        message?: string;
      };

      if (!response.ok) {
        throw new Error(json.message || "Failed to delete donation request.");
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

  // Update Status
  const handleStatusUpdate = async (
    id: string,
    status: "done" | "canceled"
  ) => {
    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      setUpdatingId(id);

      const response = await fetch(
        `${API_URL}/donations/${id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );

      const json = (await response.json().catch(() => ({}))) as {
        message?: string;
      };

      if (!response.ok) {
        throw new Error(json.message || "Failed to update donation status.");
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
        error instanceof Error ? error.message : "Status update failed."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-red-600" />
      </div>
    );
  }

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

  // Action Buttons
  const ActionButtons = ({ request }: { request: DonationRequest }) => (
    <div className="flex flex-nowrap items-center gap-2 whitespace-nowrap">
      <Link
        href={`/dashboard/donor/my-donation-requests/${request._id}`}
        title="View Details"
        className="shrink-0 rounded-md bg-blue-50 p-1.5 text-blue-600 hover:bg-blue-100"
      >
        <Eye size={14} />
      </Link>

      <button
        onClick={() => handleEdit(request)}
        title="Edit"
        className="shrink-0 rounded-md bg-yellow-50 p-1.5 text-yellow-600 hover:bg-yellow-100"
      >
        <Pencil size={14} />
      </button>

      <button
        onClick={() => setSelectedRequest(request)}
        title="Delete"
        className="shrink-0 rounded-md bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
      >
        <Trash2 size={14} />
      </button>

      {request.status === "inprogress" && (
        <>
          <button
            onClick={() => handleStatusUpdate(request._id, "done")}
            disabled={updatingId === request._id}
            title="Mark as Done"
            className="shrink-0 rounded-md bg-green-50 p-1.5 text-green-600 disabled:opacity-50"
          >
            {updatingId === request._id ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <CheckCircle size={14} />
            )}
          </button>

          <button
            onClick={() => handleStatusUpdate(request._id, "canceled")}
            disabled={updatingId === request._id}
            title="Cancel Request"
            className="shrink-0 rounded-md bg-red-50 p-1.5 text-red-600 disabled:opacity-50"
          >
            <XCircle size={14} />
          </button>
        </>
      )}
    </div>
  );

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            My Donation Requests
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage all your blood donation requests.
          </p>
        </div>

        <Link
          href="/dashboard/donor/create-donation-request"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
        >
          <Droplet size={18} />
          Create Donation Request
        </Link>
      </div>

      {/* Filter */}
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
              className="mt-5 inline-block rounded-lg bg-red-600 px-5 py-3 text-white hover:bg-red-700"
            >
              Create Your First Request
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden w-full min-w-0 overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm lg:block">
            <table className="w-full min-w-[950px] table-fixed text-left text-xs">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="w-[13%] px-1.5 py-3">Recipient</th>
                  <th className="w-[17%] px-1.5 py-3">Location</th>
                  <th className="w-[8%] px-1.5 py-3">Blood</th>
                  <th className="w-[15%] px-1.5 py-3">Date & Time</th>
                  <th className="w-[10%] px-1.5 py-3">Status</th>
                  <th className="w-[15%] px-1.5 py-3">Donor</th>
                  <th className="w-[22%] px-1.5 py-3">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredRequests.map((request) => (
                  <tr
                    key={request._id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="break-words px-1.5 py-3 text-xs font-medium text-gray-800">
                      {request.recipientName}
                    </td>

                    <td className="px-1.5 py-3 text-xs text-gray-600">
                      <div className="flex items-start gap-1">
                        <MapPin
                          size={12}
                          className="mt-0.5 shrink-0 text-red-500"
                        />

                        <span className="break-words leading-4">
                          {request.recipientDistrict},{" "}
                          {request.recipientUpazila}
                        </span>
                      </div>
                    </td>

                    <td className="px-1.5 py-3">
                      <span className="inline-block rounded-md bg-red-50 px-1.5 py-1 text-xs font-bold text-red-600">
                        {request.bloodGroup}
                      </span>
                    </td>

                    <td className="px-1.5 py-3 text-xs text-gray-600">
                      <div className="flex items-start gap-1">
                        <CalendarDays
                          size={11}
                          className="mt-0.5 shrink-0"
                        />

                        <span className="break-words">
                          {request.donationDate}
                        </span>
                      </div>

                      <div className="mt-1 flex items-start gap-1 text-gray-500">
                        <Clock
                          size={11}
                          className="mt-0.5 shrink-0"
                        />

                        <span className="break-words">
                          {request.donationTime}
                        </span>
                      </div>
                    </td>

                    <td className="px-1.5 py-3">
                      <span
                        className={`inline-block rounded-full px-2 py-1 text-[10px] font-semibold capitalize ${
                          statusStyles[request.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {request.status}
                      </span>
                    </td>

                    <td className="break-words px-1.5 py-3 text-xs">
                      {request.status === "inprogress" &&
                      request.donorName &&
                      request.donorEmail ? (
                        <>
                          <p className="break-words font-medium text-gray-800">
                            {request.donorName}
                          </p>

                          <p className="mt-1 break-all text-[10px] text-gray-500">
                            {request.donorEmail}
                          </p>
                        </>
                      ) : (
                        <span className="text-gray-400">
                          Not available
                        </span>
                      )}
                    </td>

                    <td className="px-1.5 py-3">
                      <ActionButtons request={request} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile and Tablet Cards */}
          <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:hidden">
            {filteredRequests.map((request) => (
              <div
                key={request._id}
                className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
              >
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                      <Droplet size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="break-words text-sm font-bold leading-6 text-gray-900">
                        {request.recipientName}
                      </h3>

                      <p className="mt-0.5 text-xs text-gray-500">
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

                <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 text-sm">
                  <div className="min-w-0">
                    <p className="text-xs text-gray-400">Blood Group</p>

                    <p className="mt-1 font-bold text-red-600">
                      {request.bloodGroup}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-gray-400">Location</p>

                    <p className="mt-1 flex min-w-0 items-start gap-1.5 break-words font-medium leading-5 text-gray-700">
                      <MapPin
                        size={14}
                        className="mt-0.5 shrink-0 text-red-500"
                      />

                      <span className="min-w-0 break-words">
                        {request.recipientDistrict},{" "}
                        {request.recipientUpazila}
                      </span>
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-gray-400">Donation Date</p>

                    <p className="mt-1 flex min-w-0 items-start gap-1.5 break-words font-medium leading-5 text-gray-700">
                      <CalendarDays
                        size={14}
                        className="mt-0.5 shrink-0"
                      />

                      <span className="min-w-0 break-words">
                        {request.donationDate}
                      </span>
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-gray-400">Donation Time</p>

                    <p className="mt-1 flex min-w-0 items-start gap-1.5 break-words font-medium leading-5 text-gray-700">
                      <Clock
                        size={14}
                        className="mt-0.5 shrink-0"
                      />

                      <span className="min-w-0 break-words">
                        {request.donationTime}
                      </span>
                    </p>
                  </div>
                </div>

                {request.status === "inprogress" && (
                  <div className="mt-5 min-w-0 rounded-lg bg-blue-50 p-3">
                    <p className="mb-2 text-xs font-semibold text-blue-700">
                      Donor Information
                    </p>

                    {request.donorName && request.donorEmail ? (
                      <div className="min-w-0 space-y-1">
                        <p className="break-words text-sm font-medium text-gray-800">
                          {request.donorName}
                        </p>

                        <p className="break-all text-xs text-gray-600">
                          {request.donorEmail}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500">
                        Donor information not available.
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-5 min-w-0 border-t border-gray-100 pt-4">
                  <p className="mb-3 text-xs font-semibold text-gray-500">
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

      {/* Update Modal */}
      {editingRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Update Donation Request
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Update your donation request information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingRequest(null)}
                disabled={saving}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-red-600"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleUpdate}>
              <div className="max-h-[65vh] space-y-5 overflow-y-auto p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {(
                    [
                      ["recipientName", "Recipient Name", "text"],
                      ["recipientDistrict", "District", "text"],
                      ["recipientUpazila", "Upazila", "text"],
                      ["hospitalName", "Hospital Name", "text"],
                      ["fullAddress", "Full Address", "text"],
                      ["donationDate", "Donation Date", "date"],
                      ["donationTime", "Donation Time", "time"],
                    ] as const
                  ).map(([name, label, type]) => (
                    <div key={name}>
                      <label className="mb-2 block text-sm font-semibold text-gray-700">
                        {label}
                      </label>

                      <input
                        type={type}
                        name={name}
                        value={editForm[name]}
                        onChange={handleEditChange}
                        required
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      />
                    </div>
                  ))}

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Blood Group
                    </label>

                    <select
                      name="bloodGroup"
                      value={editForm.bloodGroup}
                      onChange={handleEditChange}
                      required
                      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    >
                      <option value="">Select Blood Group</option>

                      {[
                        "A+",
                        "A-",
                        "B+",
                        "B-",
                        "AB+",
                        "AB-",
                        "O+",
                        "O-",
                      ].map((group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Request Message
                  </label>

                  <textarea
                    name="requestMessage"
                    value={editForm.requestMessage}
                    onChange={handleEditChange}
                    rows={4}
                    className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setEditingRequest(null)}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <AlertCircle size={25} />
            </div>

            <h2 className="text-xl font-bold text-gray-900">
              Delete Donation Request?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to delete the donation request for{" "}
              <strong className="break-words text-gray-800">
                {selectedRequest.recipientName}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setSelectedRequest(null)}
                disabled={deleting}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
