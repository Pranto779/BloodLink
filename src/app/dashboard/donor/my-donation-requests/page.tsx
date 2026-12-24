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
import {
  deleteDonationUnencoded,
  getDonationsByEmail,
  updateDonationStatusUnencoded,
  updateDonationUnencoded,
} from "@/services/donations.service";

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
  pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/70 ring-inset dark:bg-amber-950/30 dark:text-amber-300 dark:ring-amber-900/50",
  inprogress: "bg-blue-50 text-blue-700 ring-1 ring-blue-200/70 ring-inset dark:bg-blue-950/30 dark:text-blue-300 dark:ring-blue-900/50",
  done: "bg-emerald-50 text-[#16A34A] ring-1 ring-emerald-200/70 ring-inset dark:bg-emerald-950/30 dark:text-emerald-300 dark:ring-emerald-900/50",
  canceled: "bg-[#FEE2E2] text-[#B91C1C] ring-1 ring-red-200/70 ring-inset dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/50",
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

        const response = await getDonationsByEmail(user.email);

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

      const response = await updateDonationUnencoded(
        editingRequest._id,
        editForm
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

      const response = await deleteDonationUnencoded(selectedRequest._id);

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

      const response = await updateDonationStatusUnencoded(id, { status });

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
        <Loader2 className="h-9 w-9 animate-spin text-[#DC2626]" />
      </div>
    );
  }

  if (!user?.email) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
          <Droplet className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">Please login first</h2>

        <Link
          href="/login"
          className="inline-flex h-11 items-center rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-6 text-sm font-bold text-white shadow-md shadow-red-600/15 transition hover:opacity-95"
        >
          Login
        </Link>
      </div>
    );
  }

  // Action Buttons
  const ActionButtons = ({ request }: { request: DonationRequest }) => (
    <div className="flex flex-nowrap items-center gap-1.5 whitespace-nowrap">
      <Link
        href={`/dashboard/donor/my-donation-requests/${request._id}`}
        title="View Details"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-300 dark:hover:bg-red-950/25"
      >
        <Eye size={14} />
      </Link>

      <button
        onClick={() => handleEdit(request)}
        title="Edit"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-300 dark:hover:bg-red-950/25"
      >
        <Pencil size={14} />
      </button>

      <button
        onClick={() => setSelectedRequest(request)}
        title="Delete"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-red-200/80 bg-red-50 text-[#DC2626] transition hover:bg-[#FEE2E2] dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
      >
        <Trash2 size={14} />
      </button>

      {request.status === "inprogress" && (
        <>
          <button
            onClick={() => handleStatusUpdate(request._id, "done")}
            disabled={updatingId === request._id}
            title="Mark as Done"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-[#16A34A] transition hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300"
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
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-red-200/80 bg-red-50 text-[#DC2626] transition hover:bg-[#FEE2E2] disabled:opacity-50 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
          >
            <XCircle size={14} />
          </button>
        </>
      )}
    </div>
  );

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#DC2626]">
            Donor Requests
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-3xl dark:text-white">
            My Donation Requests
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage all your blood donation requests.
          </p>
        </div>

        <Link
          href="/dashboard/donor/create-donation-request"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 text-sm font-bold text-white shadow-md shadow-red-600/15 transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <Droplet size={17} />
          Create Donation Request
        </Link>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-border/80 bg-card p-2 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
        {["all", "pending", "inprogress", "done", "canceled"].map(
          (status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-xl px-4 py-2 text-xs font-bold capitalize transition-all ${
                filter === status
                  ? "bg-gradient-to-r from-[#DC2626] to-[#B91C1C] text-white shadow-sm shadow-red-600/20"
                  : "bg-muted/50 text-zinc-600 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-300 dark:hover:bg-red-950/25"
              }`}
            >
              {status === "all" ? "All Requests" : status}
            </button>
          )
        )}
      </div>

      {/* Empty State */}
      {filteredRequests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-red-200/80 bg-card p-10 text-center dark:border-red-900/50">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
            <Droplet className="h-7 w-7" />
          </div>

          <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
            {requests.length === 0
              ? "You haven't created any donation requests yet."
              : "No requests found for this status."}
          </h2>

          {requests.length === 0 && (
            <Link
              href="/dashboard/donor/create-donation-request"
              className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 text-sm font-bold text-white shadow-md shadow-red-600/15 hover:opacity-95"
            >
              Create Your First Request
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table - No Horizontal Scrollbar */}
          <div className="hidden w-full min-w-0 overflow-hidden rounded-2xl border border-border/90 bg-card shadow-[0_1px_2px_rgba(24,24,27,0.03)] lg:block">
            <table className="w-full table-fixed text-left text-xs">
              <thead className="border-b border-border/80 bg-muted/60 text-muted-foreground">
                <tr>
                  <th className="w-[13%] px-3 py-3.5 text-[10px] font-bold tracking-wide uppercase">Recipient</th>
                  <th className="w-[17%] px-3 py-3.5 text-[10px] font-bold tracking-wide uppercase">Location</th>
                  <th className="w-[8%] px-3 py-3.5 text-[10px] font-bold tracking-wide uppercase">Blood</th>
                  <th className="w-[15%] px-3 py-3.5 text-[10px] font-bold tracking-wide uppercase">Date & Time</th>
                  <th className="w-[10%] px-3 py-3.5 text-[10px] font-bold tracking-wide uppercase">Status</th>
                  <th className="w-[15%] px-3 py-3.5 text-[10px] font-bold tracking-wide uppercase">Donor</th>
                  <th className="w-[22%] px-3 py-3.5 text-[10px] font-bold tracking-wide uppercase">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border/70">
                {filteredRequests.map((request) => (
                  <tr
                    key={request._id}
                    className="transition-colors hover:bg-red-50/30 dark:hover:bg-red-950/10"
                  >
                    <td className="break-words px-3 py-4 text-xs font-bold text-zinc-900 dark:text-white">
                      {request.recipientName}
                    </td>

                    <td className="px-3 py-4 text-xs text-zinc-600 dark:text-zinc-300">
                      <div className="flex min-w-0 items-start gap-1.5">
                        <MapPin
                          size={12}
                          className="mt-0.5 shrink-0 text-[#DC2626] dark:text-red-300"
                        />

                        <span className="min-w-0 break-words leading-4">
                          {request.recipientDistrict},{" "}
                          {request.recipientUpazila}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-4">
                      <span className="inline-block rounded-lg bg-[#FEE2E2] px-2 py-1 text-xs font-extrabold text-[#B91C1C] ring-1 ring-red-200/70 ring-inset dark:bg-red-950/45 dark:text-red-300 dark:ring-red-900/60">
                        {request.bloodGroup}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-xs text-zinc-600 dark:text-zinc-300">
                      <div className="flex items-start gap-1.5">
                        <CalendarDays
                          size={11}
                          className="mt-0.5 shrink-0 text-muted-foreground"
                        />

                        <span className="break-words">
                          {request.donationDate}
                        </span>
                      </div>

                      <div className="mt-1 flex items-start gap-1.5 text-muted-foreground">
                        <Clock
                          size={11}
                          className="mt-0.5 shrink-0"
                        />

                        <span className="break-words">
                          {request.donationTime}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${
                          statusStyles[request.status] ||
                          "bg-muted text-muted-foreground"
                        }`}
                      >
                        {request.status}
                      </span>
                    </td>

                    <td className="break-words px-3 py-4 text-xs">
                      {request.status === "inprogress" &&
                      request.donorName &&
                      request.donorEmail ? (
                        <>
                          <p className="break-words font-semibold text-zinc-800 dark:text-zinc-100">
                            {request.donorName}
                          </p>

                          <p className="mt-1 break-all text-[10px] text-muted-foreground">
                            {request.donorEmail}
                          </p>
                        </>
                      ) : (
                        <span className="text-muted-foreground">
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
          <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:hidden">
            {filteredRequests.map((request) => (
              <div
                key={request._id}
                className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border/90 bg-card p-4 shadow-[0_1px_2px_rgba(24,24,27,0.03)]"
              >
                <div className="flex min-w-0 items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                      <Droplet size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="break-words text-sm font-bold leading-6 text-zinc-900 dark:text-white">
                        {request.recipientName}
                      </h3>

                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Recipient
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold capitalize ${
                      statusStyles[request.status] ||
                      "bg-muted text-muted-foreground"
                    }`}
                  >
                    {request.status}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-5 text-sm">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Blood Group</p>

                    <p className="mt-1 font-extrabold text-[#DC2626] dark:text-red-300">
                      {request.bloodGroup}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Location</p>

                    <p className="mt-1 flex min-w-0 items-start gap-1.5 break-words text-xs font-semibold leading-5 text-zinc-700 dark:text-zinc-200">
                      <MapPin
                        size={14}
                        className="mt-0.5 shrink-0 text-[#DC2626] dark:text-red-300"
                      />

                      <span className="min-w-0 break-words">
                        {request.recipientDistrict},{" "}
                        {request.recipientUpazila}
                      </span>
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Donation Date</p>

                    <p className="mt-1 flex min-w-0 items-start gap-1.5 break-words text-xs font-semibold leading-5 text-zinc-700 dark:text-zinc-200">
                      <CalendarDays
                        size={14}
                        className="mt-0.5 shrink-0 text-muted-foreground"
                      />

                      <span className="min-w-0 break-words">
                        {request.donationDate}
                      </span>
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Donation Time</p>

                    <p className="mt-1 flex min-w-0 items-start gap-1.5 break-words text-xs font-semibold leading-5 text-zinc-700 dark:text-zinc-200">
                      <Clock
                        size={14}
                        className="mt-0.5 shrink-0 text-muted-foreground"
                      />

                      <span className="min-w-0 break-words">
                        {request.donationTime}
                      </span>
                    </p>
                  </div>
                </div>

                {request.status === "inprogress" && (
                  <div className="mt-5 min-w-0 rounded-xl border border-blue-200/70 bg-blue-50 p-3 dark:border-blue-900/50 dark:bg-blue-950/25">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                      Donor Information
                    </p>

                    {request.donorName && request.donorEmail ? (
                      <div className="min-w-0 space-y-1">
                        <p className="break-words text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                          {request.donorName}
                        </p>

                        <p className="break-all text-xs text-zinc-600 dark:text-zinc-300">
                          {request.donorEmail}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Donor information not available.
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-5 min-w-0 border-t border-border/80 pt-4">
                  <p className="mb-3 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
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
        <p className="text-xs font-medium text-muted-foreground">
          Showing {filteredRequests.length} of {requests.length} requests
        </p>
      )}

      {/* Update Modal */}
      {editingRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border bg-card shadow-2xl shadow-zinc-950/25">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border/80 bg-card px-5 py-4 sm:px-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#DC2626]">
                  Donor Request
                </p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  Update Donation Request
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Update your donation request information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingRequest(null)}
                disabled={saving}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted-foreground transition hover:bg-red-50 hover:text-[#DC2626] disabled:opacity-60 dark:hover:bg-red-950/25"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdate}>
              <div className="space-y-5 p-5 sm:p-6">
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
                      <label className="mb-2 block text-[13px] font-semibold text-zinc-700 dark:text-zinc-200">
                        {label}
                      </label>

                      <input
                        type={type}
                        name={name}
                        value={editForm[name]}
                        onChange={handleEditChange}
                        required
                        className="h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm font-medium text-zinc-900 shadow-xs outline-none transition-all placeholder:text-zinc-400 hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
                      />
                    </div>
                  ))}

                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-zinc-700 dark:text-zinc-200">
                      Blood Group
                    </label>

                    <select
                      name="bloodGroup"
                      value={editForm.bloodGroup}
                      onChange={handleEditChange}
                      required
                      className="h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm font-medium text-zinc-900 shadow-xs outline-none transition-all hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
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
                  <label className="mb-2 block text-[13px] font-semibold text-zinc-700 dark:text-zinc-200">
                    Request Message
                  </label>

                  <textarea
                    name="requestMessage"
                    value={editForm.requestMessage}
                    onChange={handleEditChange}
                    rows={4}
                    className="w-full resize-none rounded-xl border border-input bg-white px-3.5 py-3 text-sm font-medium text-zinc-900 shadow-xs outline-none transition-all placeholder:text-zinc-400 hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-border/80 bg-muted/40 px-5 py-4 sm:flex-row sm:px-6">
                <button
                  type="button"
                  onClick={() => setEditingRequest(null)}
                  disabled={saving}
                  className="h-11 rounded-xl border border-border bg-card px-5 text-sm font-semibold text-zinc-700 transition hover:bg-muted disabled:opacity-60 dark:text-zinc-200"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 text-sm font-bold text-white shadow-md shadow-red-600/15 transition hover:opacity-95 disabled:opacity-60"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl shadow-zinc-950/25">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
              <AlertCircle size={24} />
            </div>

            <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
              Delete Donation Request?
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Are you sure you want to delete the donation request for{" "}
              <strong className="break-words font-bold text-zinc-800 dark:text-zinc-100">
                {selectedRequest.recipientName}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setSelectedRequest(null)}
                disabled={deleting}
                className="h-11 rounded-xl border border-border bg-card px-5 text-sm font-semibold text-zinc-700 transition hover:bg-muted disabled:opacity-60 dark:text-zinc-200"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex h-11 items-center gap-2 rounded-xl bg-[#DC2626] px-5 text-sm font-bold text-white shadow-sm shadow-red-600/20 transition hover:bg-[#B91C1C] disabled:opacity-60"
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