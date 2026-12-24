"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplet,
  Eye,
  Filter,
  Hospital,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  User,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteDonationEncoded,
  getDonationDetails,
  getDonations,
  updateDonationEncoded,
  updateDonationStatusEncoded,
} from "@/services/donations.service";

type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

interface IDonation {
  _id: string;
  requesterName?: string;
  requesterEmail?: string;
  recipientName?: string;
  recipientDistrict?: string;
  recipientUpazila?: string;
  recipientHospital?: string;
  hospitalName?: string;
  hospital?: string;
  fullAddress?: string;
  bloodGroup?: string;
  donationDate?: string;
  donationTime?: string;
  requestMessage?: string;
  status?: DonationStatus;
  donorName?: string | null;
  donorEmail?: string | null;
  createdAt?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const ITEMS_PER_PAGE = 5;

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const STATUS_FILTERS: Array<{
  value: "all" | DonationStatus;
  label: string;
  icon: typeof Filter;
}> = [
  { value: "all", label: "All", icon: Filter },
  { value: "pending", label: "Pending", icon: Clock },
  { value: "inprogress", label: "In Progress", icon: Loader2 },
  { value: "done", label: "Done", icon: CheckCircle },
  { value: "canceled", label: "Canceled", icon: XCircle },
];

const statusStyles: Record<DonationStatus, string> = {
  pending: "border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300",
  inprogress: "border-blue-200/80 bg-blue-50 text-blue-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-300",
  done: "border-emerald-200/80 bg-emerald-50 text-[#16A34A] dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300",
  canceled: "border-red-200/80 bg-[#FEE2E2] text-[#B91C1C] dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300",
};

const statusLabels: Record<DonationStatus, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
};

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

function normalizeStatus(value?: string | null): DonationStatus {
  const v = String(value || "pending").toLowerCase().trim();
  if (v === "in-progress" || v === "in_progress" || v === "inprogress") {
    return "inprogress";
  }
  if (v === "completed") return "done";
  if (v === "cancelled") return "canceled";
  if (v === "done" || v === "canceled" || v === "pending") return v;
  return "pending";
}

function extractList(payload: unknown): IDonation[] {
  if (Array.isArray(payload)) return payload as IDonation[];
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    for (const key of ["donations", "requests", "data", "results"]) {
      if (Array.isArray(record[key])) return record[key] as IDonation[];
    }
  }
  return [];
}

function extractDonation(payload: unknown): IDonation | null {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (record._id) return record as unknown as IDonation;
    for (const key of ["donation", "request", "data", "details"]) {
      const nested = record[key];
      if (nested && typeof nested === "object" && (nested as Record<string, unknown>)._id) {
        return nested as IDonation;
      }
    }
  }
  return null;
}

function getHospital(donation: IDonation) {
  return donation.hospitalName || donation.recipientHospital || donation.hospital || "";
}

function getLocation(donation: IDonation) {
  return [donation.recipientUpazila, donation.recipientDistrict]
    .filter(Boolean)
    .join(", ");
}

async function readErrorMessage(response: Response, fallback: string) {
  try {
    const data = (await response.json()) as { error?: string; message?: string };
    return data.error || data.message || fallback;
  } catch {
    return fallback;
  }
}

export default function AllDonationRequestsPage() {
  const [donations, setDonations] = useState<IDonation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [search, setSearch] = useState("");
  const [activeStatus, setActiveStatus] = useState<"all" | DonationStatus>("all");

  const [currentPage, setCurrentPage] = useState(1);

  const [selectedDonation, setSelectedDonation] = useState<IDonation | null>(null);
  const [viewModal, setViewModal] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  const [editModal, setEditModal] = useState(false);
  const [formData, setFormData] = useState<EditForm>(initialEditForm);
  const [saving, setSaving] = useState(false);

  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  // Fetch all donations
  const fetchDonations = useCallback(async () => {
    try {
      if (!API_URL) {
        throw new Error("API URL is not configured");
      }

      const response = await getDonations();

      if (!response.ok) {
        throw new Error("Failed to fetch donation requests");
      }

      const data = await response.json();
      setDonations(extractList(data));
      setError(false);
    } catch (err) {
      console.error("Fetch Donations Error:", err);
      setError(true);
      toast.error("Failed to load donation requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      await fetchDonations();
    })();
  }, [fetchDonations]);

  const handleRetry = () => {
    setLoading(true);
    setError(false);
    void fetchDonations();
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (value: "all" | DonationStatus) => {
    setActiveStatus(value);
    setCurrentPage(1);
  };

  // Search and filter
  const filteredDonations = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return donations.filter((donation) => {
      const matchesSearch =
        !searchText ||
        [
          donation.recipientName,
          donation.requesterName,
          donation.requesterEmail,
          donation.recipientDistrict,
          donation.recipientUpazila,
          donation.bloodGroup,
          getHospital(donation),
          donation.donorName,
          donation.donorEmail,
        ].some((value) => value?.toLowerCase().includes(searchText));

      const matchesStatus =
        activeStatus === "all" ||
        normalizeStatus(donation.status) === activeStatus;

      return matchesSearch && matchesStatus;
    });
  }, [donations, search, activeStatus]);

  // Pagination
  const totalPages = Math.ceil(filteredDonations.length / ITEMS_PER_PAGE);
  const safePage = Math.min(currentPage, Math.max(totalPages, 1));

  const paginatedDonations = filteredDonations.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  // Counts
  const counts = useMemo(() => {
    const result: Record<"all" | DonationStatus, number> = {
      all: donations.length,
      pending: 0,
      inprogress: 0,
      done: 0,
      canceled: 0,
    };
    for (const donation of donations) {
      result[normalizeStatus(donation.status)] += 1;
    }
    return result;
  }, [donations]);

  // Open view modal and fetch details
  const handleView = async (donation: IDonation) => {
    setSelectedDonation(donation);
    setViewModal(true);
    setDetailLoading(true);

    try {
      const response = await getDonationDetails(donation._id);

      if (!response.ok) {
        throw new Error("Failed to fetch donation details");
      }

      const data = await response.json();
      const details = extractDonation(data);
      if (details) setSelectedDonation(details);
    } catch (err) {
      console.error("Fetch Donation Details Error:", err);
      toast.error("Could not load full details. Showing available information.");
    } finally {
      setDetailLoading(false);
    }
  };

  // Open edit modal
  const handleEdit = (donation: IDonation) => {
    setSelectedDonation(donation);
    setFormData({
      recipientName: donation.recipientName || "",
      recipientDistrict: donation.recipientDistrict || "",
      recipientUpazila: donation.recipientUpazila || "",
      hospitalName: getHospital(donation),
      fullAddress: donation.fullAddress || "",
      bloodGroup: donation.bloodGroup || "",
      donationDate: donation.donationDate || "",
      donationTime: donation.donationTime || "",
      requestMessage: donation.requestMessage || "",
    });
    setEditModal(true);
  };

  // Update donation
  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedDonation || saving) return;

    const required: Array<[keyof EditForm, string]> = [
      ["recipientName", "Recipient name"],
      ["recipientDistrict", "District"],
      ["recipientUpazila", "Upazila"],
      ["hospitalName", "Hospital"],
      ["fullAddress", "Full address"],
      ["bloodGroup", "Blood group"],
      ["donationDate", "Donation date"],
      ["donationTime", "Donation time"],
    ];

    for (const [field, label] of required) {
      if (!formData[field].trim()) {
        toast.error(`${label} is required`);
        return;
      }
    }

    try {
      setSaving(true);

      const payload = {
        recipientName: formData.recipientName.trim(),
        recipientDistrict: formData.recipientDistrict.trim(),
        recipientUpazila: formData.recipientUpazila.trim(),
        hospitalName: formData.hospitalName.trim(),
        recipientHospital: formData.hospitalName.trim(),
        fullAddress: formData.fullAddress.trim(),
        bloodGroup: formData.bloodGroup,
        donationDate: formData.donationDate,
        donationTime: formData.donationTime,
        requestMessage: formData.requestMessage.trim(),
      };

      const response = await updateDonationEncoded(
        selectedDonation._id,
        payload
      );

      if (!response.ok) {
        const message = await readErrorMessage(response, "Failed to update donation");
        throw new Error(message);
      }

      let updated = extractDonation(await response.json().catch(() => null));

      if (!updated) {
        updated = {
          ...selectedDonation,
          ...payload,
        };
      }

      setDonations((prev) =>
        prev.map((item) =>
          item._id === selectedDonation._id ? { ...item, ...updated } : item
        )
      );

      toast.success("Donation request updated successfully");
      setEditModal(false);
      setSelectedDonation(null);
    } catch (err) {
      console.error("Update Donation Error:", err);
      toast.error(err instanceof Error ? err.message : "Failed to update donation request");
    } finally {
      setSaving(false);
    }
  };

  // Open delete modal
  const handleDeleteClick = (donation: IDonation) => {
    setSelectedDonation(donation);
    setDeleteModal(true);
  };

  // Delete donation
  const handleDelete = async () => {
    if (!selectedDonation || deleting) return;

    try {
      setDeleting(true);

      const response = await deleteDonationEncoded(selectedDonation._id);

      if (!response.ok) {
        const message = await readErrorMessage(response, "Failed to delete donation");
        throw new Error(message);
      }

      setDonations((prev) =>
        prev.filter((item) => item._id !== selectedDonation._id)
      );

      toast.success("Donation request deleted successfully");
      setDeleteModal(false);
      setSelectedDonation(null);
    } catch (err) {
      console.error("Delete Donation Error:", err);
      toast.error(err instanceof Error ? err.message : "Failed to delete donation request");
    } finally {
      setDeleting(false);
    }
  };

  // Update status
  const handleStatusUpdate = async (donation: IDonation, status: DonationStatus) => {
    if (!donation._id || normalizeStatus(donation.status) === status) return;

    try {
      setUpdatingStatus(donation._id);

      const response = await updateDonationStatusEncoded(donation._id, {
        status,
      });

      if (!response.ok) {
        const message = await readErrorMessage(response, "Failed to update status");
        throw new Error(message);
      }

      setDonations((prev) =>
        prev.map((item) =>
          item._id === donation._id ? { ...item, status } : item
        )
      );

      toast.success(`Status updated to ${statusLabels[status]}`);
    } catch (err) {
      console.error("Update Status Error:", err);
      toast.error(err instanceof Error ? err.message : "Failed to update donation status");
    } finally {
      setUpdatingStatus(null);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#DC2626]" />
        <p className="text-sm text-muted-foreground">Loading donation requests...</p>
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="h-7 w-7" />
        </div>
        <div>
          <h2 className="font-bold tracking-tight text-zinc-900 dark:text-white">Failed to Load Donation Requests</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Please check your API connection and try again.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRetry}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 text-sm font-bold text-white shadow-md shadow-red-600/15 transition hover:opacity-95"
        >
          <RefreshCw size={15} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 pb-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <div className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#DC2626]">
            <Droplet size={15} />
            Donation Management
          </div>
          <h1 className="text-2xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-3xl dark:text-white">
            All Blood Donation Requests
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Review, update and manage every blood donation request.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:flex xl:flex-wrap">
          <div className="flex items-center gap-2.5 rounded-2xl border border-border/90 bg-card px-3 py-2.5 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
              <Droplet size={15} />
            </div>
            <div>
              <p className="text-[9px] font-bold tracking-wide text-muted-foreground uppercase">Total Requests</p>
              <p className="text-base font-extrabold leading-tight text-zinc-900 dark:text-white">{counts.all}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200/70 bg-amber-50/80 px-3 py-2.5 dark:border-amber-900/50 dark:bg-amber-950/25">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300">
              <Clock size={15} />
            </div>
            <div>
              <p className="text-[9px] font-bold tracking-wide text-amber-700 uppercase dark:text-amber-300">Pending</p>
              <p className="text-base font-extrabold leading-tight text-amber-700 dark:text-amber-300">{counts.pending}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl border border-blue-200/70 bg-blue-50/80 px-3 py-2.5 dark:border-blue-900/50 dark:bg-blue-950/25">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
              <Loader2 size={15} />
            </div>
            <div>
              <p className="text-[9px] font-bold tracking-wide text-blue-700 uppercase dark:text-blue-300">In Progress</p>
              <p className="text-base font-extrabold leading-tight text-blue-700 dark:text-blue-300">{counts.inprogress}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200/70 bg-emerald-50/80 px-3 py-2.5 dark:border-emerald-900/50 dark:bg-emerald-950/25">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-[#16A34A] dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle size={15} />
            </div>
            <div>
              <p className="text-[9px] font-bold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">Done</p>
              <p className="text-base font-extrabold leading-tight text-[#16A34A] dark:text-emerald-300">{counts.done}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-border/90 bg-card p-3 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:p-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <Search
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                placeholder="Search recipient, requester, email, location..."
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-white pr-10 pl-10 text-xs font-medium text-zinc-900 shadow-xs outline-none transition-all placeholder:text-zinc-400 hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-zinc-700"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-muted-foreground">
                {filteredDonations.length} of {donations.length} requests
              </span>
              {(search || activeStatus !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    handleSearchChange("");
                    handleFilterChange("all");
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[11px] font-bold text-muted-foreground transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:hover:bg-red-950/25"
                >
                  <X size={12} />
                  Clear filters
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-muted/60 p-1">
            {STATUS_FILTERS.map((status) => {
              const Icon = status.icon;
              const active = activeStatus === status.value;
              return (
                <button
                  key={status.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleFilterChange(status.value)}
                  className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-card text-[#DC2626] shadow-sm ring-1 ring-border dark:text-red-300"
                      : "text-muted-foreground hover:bg-card/70 hover:text-zinc-800 dark:hover:text-zinc-200"
                  }`}
                >
                  <Icon size={14} className="shrink-0" />
                  {status.label}
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-[#FEE2E2] text-[#B91C1C] dark:bg-red-950/50 dark:text-red-300"
                        : "bg-card/70 text-muted-foreground"
                    }`}
                  >
                    {counts[status.value]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* List heading */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-white">Donation Requests</h2>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Manage all requests from one place
          </p>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground ring-1 ring-border ring-inset">
          {filteredDonations.length} requests found
        </span>
      </div>

      {/* Empty State */}
      {paginatedDonations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-red-200/80 bg-card py-16 text-center dark:border-red-900/50">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
            <Droplet className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
            No donation requests found
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Try changing your search or filter.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-border/90 bg-card shadow-[0_1px_2px_rgba(24,24,27,0.03)] lg:block">
            <div className="overflow-x-auto overscroll-x-contain">
              <table className="min-w-full text-left text-xs">
                <thead className="border-b border-border/80 bg-muted/60 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3.5 text-[10px] font-bold tracking-wide uppercase">Recipient / Requester</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold tracking-wide uppercase">Location</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold tracking-wide uppercase">Blood</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold tracking-wide uppercase">Schedule</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold tracking-wide uppercase">Status</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold tracking-wide uppercase">Donor</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold tracking-wide uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {paginatedDonations.map((donation) => {
                    const status = normalizeStatus(donation.status);
                    const busy = updatingStatus === donation._id;

                    return (
                      <tr key={donation._id} className="align-top transition-colors hover:bg-red-50/30 dark:hover:bg-red-950/10">
                        <td className="px-4 py-4">
                          <p className="font-bold text-zinc-900 dark:text-white">
                            {donation.recipientName || "N/A"}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {donation.requesterName || "N/A"}
                          </p>
                          {donation.requesterEmail && (
                            <p className="break-all text-[11px] text-muted-foreground">
                              {donation.requesterEmail}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-4 text-zinc-600 dark:text-zinc-300">
                          <p className="flex items-start gap-1.5">
                            <MapPin size={13} className="mt-0.5 shrink-0 text-[#DC2626] dark:text-red-300" />
                            <span className="break-words">
                              {getLocation(donation) || "Not provided"}
                            </span>
                          </p>
                          <p className="mt-1 break-words text-[11px] text-muted-foreground">
                            {getHospital(donation) || "Hospital not provided"}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-flex rounded-lg border border-red-200/70 bg-[#FEE2E2] px-2.5 py-1 text-xs font-extrabold text-[#B91C1C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                            {donation.bloodGroup || "N/A"}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-zinc-600 dark:text-zinc-300">
                          <p className="flex items-center gap-1.5">
                            <CalendarDays size={12} className="text-muted-foreground" />
                            {donation.donationDate || "N/A"}
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
                            <Clock size={12} className="text-muted-foreground" />
                            {donation.donationTime || "N/A"}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-1.5">
                            <select
                              value={status}
                              disabled={busy}
                              onChange={(e) =>
                                void handleStatusUpdate(
                                  donation,
                                  e.target.value as DonationStatus
                                )
                              }
                              className={`w-32 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold capitalize outline-none transition disabled:opacity-60 ${statusStyles[status]}`}
                            >
                              <option value="pending">Pending</option>
                              <option value="inprogress">In Progress</option>
                              <option value="done">Done</option>
                              <option value="canceled">Canceled</option>
                            </select>
                            {busy && (
                              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                <Loader2 size={11} className="animate-spin" />
                                Updating...
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-zinc-600 dark:text-zinc-300">
                          {donation.donorName || donation.donorEmail ? (
                            <>
                              <p className="font-semibold text-zinc-800 dark:text-zinc-100">
                                {donation.donorName || "N/A"}
                              </p>
                              <p className="break-all text-[11px] text-muted-foreground">
                                {donation.donorEmail || "N/A"}
                              </p>
                            </>
                          ) : (
                            <span className="text-[11px] text-muted-foreground">
                              Not assigned
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleView(donation)}
                              title="View details"
                              className="flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[11px] font-bold text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-300 dark:hover:bg-red-950/25"
                            >
                              <Eye size={13} />
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEdit(donation)}
                              title="Edit request"
                              className="flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[11px] font-bold text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-300 dark:hover:bg-red-950/25"
                            >
                              <Pencil size={13} />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteClick(donation)}
                              title="Delete request"
                              className="flex items-center gap-1 rounded-lg border border-red-200/70 bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-[#DC2626] transition hover:bg-[#FEE2E2] dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
                            >
                              <Trash2 size={13} />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
            {paginatedDonations.map((donation) => {
              const status = normalizeStatus(donation.status);
              const busy = updatingStatus === donation._id;

              return (
                <div
                  key={donation._id}
                  className="flex min-w-0 flex-col rounded-2xl border border-border/90 bg-card p-4 shadow-[0_1px_2px_rgba(24,24,27,0.03)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words text-sm font-bold text-zinc-900 dark:text-white">
                        {donation.recipientName || "N/A"}
                      </h3>
                      <p className="mt-0.5 break-words text-[11px] text-muted-foreground">
                        Requester: {donation.requesterName || "N/A"}
                      </p>
                      {donation.requesterEmail && (
                        <p className="break-all text-[11px] text-muted-foreground">
                          {donation.requesterEmail}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-lg border border-red-200/70 bg-[#FEE2E2] px-2 py-1 text-xs font-extrabold text-[#B91C1C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                      {donation.bloodGroup || "N/A"}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                        Location
                      </p>
                      <p className="mt-1 flex items-start gap-1 break-words font-semibold text-zinc-700 dark:text-zinc-200">
                        <MapPin size={12} className="mt-0.5 shrink-0 text-[#DC2626] dark:text-red-300" />
                        <span>{getLocation(donation) || "Not provided"}</span>
                      </p>
                      <p className="mt-1 break-words text-[11px] text-muted-foreground">
                        {getHospital(donation) || "Hospital not provided"}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                        Schedule
                      </p>
                      <p className="mt-1 flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-200">
                        <CalendarDays size={12} className="text-muted-foreground" />
                        {donation.donationDate || "N/A"}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-muted-foreground">
                        <Clock size={12} className="text-muted-foreground" />
                        {donation.donationTime || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                      Status
                    </p>
                    <div className="flex items-center gap-2">
                      <select
                        value={status}
                        disabled={busy}
                        onChange={(e) =>
                          void handleStatusUpdate(
                            donation,
                            e.target.value as DonationStatus
                          )
                        }
                        className={`min-w-0 flex-1 rounded-xl border px-3 py-2 text-xs font-bold capitalize outline-none disabled:opacity-60 ${statusStyles[status]}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="inprogress">In Progress</option>
                        <option value="done">Done</option>
                        <option value="canceled">Canceled</option>
                      </select>
                      {busy && (
                        <Loader2 size={15} className="animate-spin text-[#DC2626]" />
                      )}
                    </div>
                    {(donation.donorName || donation.donorEmail) && (
                      <p className="mt-2 break-words text-[11px] text-muted-foreground">
                        Donor: {donation.donorName || "N/A"}
                        {donation.donorEmail ? ` (${donation.donorEmail})` : ""}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-border/80 pt-3">
                    <button
                      type="button"
                      onClick={() => void handleView(donation)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-300 dark:hover:bg-red-950/25"
                    >
                      <Eye size={14} />
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(donation)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-300 dark:hover:bg-red-950/25"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteClick(donation)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-200/70 bg-red-50 px-3 py-2 text-xs font-bold text-[#DC2626] transition hover:bg-[#FEE2E2] dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Pagination */}
      {filteredDonations.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-border/90 bg-card p-3.5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            Showing{" "}
            <span className="font-bold text-zinc-700 dark:text-zinc-200">
              {(safePage - 1) * ITEMS_PER_PAGE + 1} -{" "}
              {Math.min(safePage * ITEMS_PER_PAGE, filteredDonations.length)}
            </span>{" "}
            of{" "}
            <span className="font-bold text-zinc-700 dark:text-zinc-200">
              {filteredDonations.length}
            </span>{" "}
            requests
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setCurrentPage(Math.max(safePage - 1, 1))}
              className="flex h-9 items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-red-950/25"
            >
              <ChevronLeft size={14} />
              Previous
            </button>

            <span className="min-w-[65px] text-center text-xs font-bold text-zinc-700 dark:text-zinc-200">
              {safePage} / {Math.max(totalPages, 1)}
            </span>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage(safePage + 1)}
              className="flex h-9 items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-red-950/25"
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {viewModal && selectedDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-zinc-950/55 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-zinc-950/25">
            <div className="flex items-center justify-between border-b border-border/80 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#DC2626]">
                  Admin Request View
                </p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">Donation Details</h2>
                <p className="mt-0.5 break-all text-xs text-muted-foreground">
                  Request ID: {selectedDonation._id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted-foreground transition hover:bg-red-50 hover:text-[#DC2626] dark:hover:bg-red-950/25"
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5 sm:p-6">
              {detailLoading && (
                <div className="flex items-center gap-2 rounded-xl border border-border/80 bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
                  <Loader2 size={14} className="animate-spin text-[#DC2626]" />
                  Loading latest details...
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DetailItem
                  icon={<User />}
                  label="Recipient Name"
                  value={selectedDonation.recipientName}
                />
                <DetailItem
                  icon={<Droplet />}
                  label="Blood Group"
                  value={selectedDonation.bloodGroup}
                />
                <DetailItem
                  icon={<MapPin />}
                  label="District"
                  value={selectedDonation.recipientDistrict}
                />
                <DetailItem
                  icon={<MapPin />}
                  label="Upazila"
                  value={selectedDonation.recipientUpazila}
                />
                <DetailItem
                  icon={<Hospital />}
                  label="Hospital"
                  value={getHospital(selectedDonation)}
                />
                <DetailItem
                  icon={<CalendarDays />}
                  label="Donation Date"
                  value={selectedDonation.donationDate}
                />
                <DetailItem
                  icon={<Clock />}
                  label="Donation Time"
                  value={selectedDonation.donationTime}
                />
                <DetailItem
                  icon={<User />}
                  label="Requester"
                  value={selectedDonation.requesterName}
                />
                <DetailItem
                  icon={<Mail />}
                  label="Requester Email"
                  value={selectedDonation.requesterEmail}
                />
                <DetailItem
                  icon={<User />}
                  label="Donor Name"
                  value={selectedDonation.donorName || undefined}
                />
                <DetailItem
                  icon={<Mail />}
                  label="Donor Email"
                  value={selectedDonation.donorEmail || undefined}
                />
                <DetailItem
                  icon={<AlertCircle />}
                  label="Status"
                  value={statusLabels[normalizeStatus(selectedDonation.status)]}
                />
                <div className="sm:col-span-2">
                  <DetailItem
                    icon={<MapPin />}
                    label="Full Address"
                    value={selectedDonation.fullAddress}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-border/80 bg-muted/40 p-4">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                  Request Message
                </p>
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-zinc-700 dark:text-zinc-200">
                  {selectedDonation.requestMessage || "No message provided"}
                </p>
              </div>
            </div>

            <div className="flex justify-end border-t border-border/80 bg-muted/30 px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={() => setViewModal(false)}
                className="h-11 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-5 text-sm font-bold text-white shadow-md shadow-red-600/15 transition hover:opacity-95"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModal && selectedDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-zinc-950/55 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-zinc-950/25">
            <div className="flex items-center justify-between border-b border-border/80 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#DC2626]">
                  Admin Request Editor
                </p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  Update Donation Request
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Edit the information for this request.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditModal(false)}
                disabled={saving}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted-foreground transition hover:bg-red-50 hover:text-[#DC2626] disabled:opacity-50 dark:hover:bg-red-950/25"
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleUpdate}>
              <div className="max-h-[65vh] space-y-5 overflow-y-auto p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormInput
                    label="Recipient Name"
                    value={formData.recipientName}
                    onChange={(value) =>
                      setFormData({ ...formData, recipientName: value })
                    }
                  />
                  <div>
                    <label className="mb-2 block text-[13px] font-semibold text-zinc-700 dark:text-zinc-200">
                      Blood Group
                    </label>
                    <select
                      value={formData.bloodGroup}
                      onChange={(e) =>
                        setFormData({ ...formData, bloodGroup: e.target.value })
                      }
                      required
                      className="h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm font-medium text-zinc-900 shadow-xs outline-none transition-all hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
                    >
                      <option value="">Select Blood Group</option>
                      {BLOOD_GROUPS.map((group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      ))}
                    </select>
                  </div>
                  <FormInput
                    label="District"
                    value={formData.recipientDistrict}
                    onChange={(value) =>
                      setFormData({ ...formData, recipientDistrict: value })
                    }
                  />
                  <FormInput
                    label="Upazila"
                    value={formData.recipientUpazila}
                    onChange={(value) =>
                      setFormData({ ...formData, recipientUpazila: value })
                    }
                  />
                  <FormInput
                    label="Hospital Name"
                    value={formData.hospitalName}
                    onChange={(value) =>
                      setFormData({ ...formData, hospitalName: value })
                    }
                  />
                  <FormInput
                    label="Full Address"
                    value={formData.fullAddress}
                    onChange={(value) =>
                      setFormData({ ...formData, fullAddress: value })
                    }
                  />
                  <FormInput
                    label="Donation Date"
                    type="date"
                    value={formData.donationDate}
                    onChange={(value) =>
                      setFormData({ ...formData, donationDate: value })
                    }
                  />
                  <FormInput
                    label="Donation Time"
                    type="time"
                    value={formData.donationTime}
                    onChange={(value) =>
                      setFormData({ ...formData, donationTime: value })
                    }
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[13px] font-semibold text-zinc-700 dark:text-zinc-200">
                    Request Message
                  </label>
                  <textarea
                    value={formData.requestMessage}
                    onChange={(e) =>
                      setFormData({ ...formData, requestMessage: e.target.value })
                    }
                    rows={4}
                    className="w-full resize-none rounded-xl border border-input bg-white px-3.5 py-3 text-sm font-medium text-zinc-900 shadow-xs outline-none transition-all placeholder:text-zinc-400 hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
                    placeholder="Additional information from the requester"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-border/80 bg-muted/30 px-5 py-4 sm:flex-row sm:px-6">
                <button
                  type="button"
                  onClick={() => setEditModal(false)}
                  disabled={saving}
                  className="h-11 rounded-xl border border-border bg-card px-5 text-sm font-semibold text-zinc-700 transition hover:bg-muted disabled:opacity-50 dark:text-zinc-200"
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
                      <Loader2 size={16} className="animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={16} />
                      Update Request
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal && selectedDonation && (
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
                {selectedDonation.recipientName || "this recipient"}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteModal(false)}
                disabled={deleting}
                className="h-11 rounded-xl border border-border bg-card px-5 text-sm font-semibold text-zinc-700 transition hover:bg-muted disabled:opacity-50 dark:text-zinc-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deleting}
                className="flex h-11 items-center gap-2 rounded-xl bg-[#DC2626] px-5 text-sm font-bold text-white shadow-sm shadow-red-600/20 transition hover:bg-[#B91C1C] disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value?: string;
}) {
  return (
    <div className="rounded-2xl border border-border/80 bg-muted/40 p-4">
      <div className="mb-2 flex items-center gap-2 text-muted-foreground">
        <span className="text-[#DC2626] [&>svg]:h-4 [&>svg]:w-4 dark:text-red-300">{icon}</span>
        <span className="text-[10px] font-bold uppercase tracking-wide">{label}</span>
      </div>
      <p className="break-words text-sm font-bold text-zinc-800 dark:text-zinc-100">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function FormInput({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-[13px] font-semibold text-zinc-700 dark:text-zinc-200">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        className="h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm font-medium text-zinc-900 shadow-xs outline-none transition-all hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
      />
    </div>
  );
}
