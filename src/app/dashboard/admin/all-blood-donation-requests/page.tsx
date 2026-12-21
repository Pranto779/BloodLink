"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  Pencil,
  Trash2,
  Droplet,
  MapPin,
  CalendarDays,
  Clock,
  Hospital,
  User,
  Mail,
  Loader2,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle,
  XCircle,
  AlertCircle,
  Filter,
} from "lucide-react";
import { toast } from "sonner";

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
  status?: "pending" | "inprogress" | "done" | "canceled";
  donorName?: string;
  donorEmail?: string;
  createdAt?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const statuses = [
  "all",
  "pending",
  "inprogress",
  "done",
  "canceled",
];

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  inprogress: "bg-blue-100 text-blue-700",
  done: "bg-green-100 text-green-700",
  canceled: "bg-red-100 text-red-700",
};

const initialForm = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  recipientHospital: "",
  fullAddress: "",
  bloodGroup: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
};

export default function AllDonationRequestsPage() {
  const [donations, setDonations] = useState<IDonation[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [activeStatus, setActiveStatus] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [selectedDonation, setSelectedDonation] =
    useState<IDonation | null>(null);

  const [viewModal, setViewModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);

  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(
    null
  );

  // Fetch all donations
  const fetchDonations = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/donations`);

      if (!response.ok) {
        throw new Error("Failed to fetch donation requests");
      }

      const data = await response.json();

      setDonations(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load donation requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  // Search and filter
  const filteredDonations = useMemo(() => {
    return donations.filter((donation) => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        donation.recipientName,
        donation.requesterName,
        donation.requesterEmail,
        donation.recipientDistrict,
        donation.recipientUpazila,
        donation.bloodGroup,
      ].some((value) => value?.toLowerCase().includes(searchText));

      const matchesStatus =
        activeStatus === "all" ||
        donation.status === activeStatus;

      return matchesSearch && matchesStatus;
    });
  }, [donations, search, activeStatus]);

  // Pagination
  const totalPages = Math.ceil(
    filteredDonations.length / itemsPerPage
  );

  const paginatedDonations = filteredDonations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, activeStatus]);

  // Open view modal
  const handleView = (donation: IDonation) => {
    setSelectedDonation(donation);
    setViewModal(true);
  };

  // Open edit modal
  const handleEdit = (donation: IDonation) => {
    setSelectedDonation(donation);

    setFormData({
      recipientName: donation.recipientName || "",
      recipientDistrict: donation.recipientDistrict || "",
      recipientUpazila: donation.recipientUpazila || "",
      recipientHospital:
        donation.recipientHospital ||
        donation.hospitalName ||
        donation.hospital ||
        "",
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

    if (!selectedDonation) return;

    try {
      setSaving(true);

      const response = await fetch(
        `${API_URL}/donations/update/${selectedDonation._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update donation");
      }

      toast.success("Donation request updated successfully");

      setEditModal(false);
      setSelectedDonation(null);

      fetchDonations();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update donation request");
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
    if (!selectedDonation) return;

    try {
      setDeleting(true);

      const response = await fetch(
        `${API_URL}/donations/delete/${selectedDonation._id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete donation");
      }

      toast.success("Donation request deleted successfully");

      setDeleteModal(false);
      setSelectedDonation(null);

      fetchDonations();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete donation request");
    } finally {
      setDeleting(false);
    }
  };

  // Update status
  const handleStatusUpdate = async (
    donation: IDonation,
    status: string
  ) => {
    if (!donation._id || donation.status === status) return;

    try {
      setUpdatingStatus(donation._id);

      const response = await fetch(
        `${API_URL}/donations/${donation._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update status");
      }

      toast.success("Donation status updated");

      fetchDonations();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update donation status");
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getHospital = (donation: IDonation) =>
    donation.recipientHospital ||
    donation.hospitalName ||
    donation.hospital ||
    "Not provided";

  const getLocation = (donation: IDonation) =>
    [
      donation.recipientUpazila,
      donation.recipientDistrict,
    ]
      .filter(Boolean)
      .join(", ") || "Not provided";

  const getStatus = (status?: string) =>
    status || "pending";

  return (
    <div className="min-h-screen bg-base-200/40 p-4 md:p-6">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-base-content md:text-3xl">
              All Donation Requests
            </h1>

            <p className="mt-1 text-sm text-base-content/60">
              Manage all blood donation requests
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-base-300 bg-base-100 px-4 py-3">
            <Droplet className="h-5 w-5 text-red-500" />

            <div>
              <p className="text-xs text-base-content/60">
                Total Requests
              </p>

              <p className="font-bold">
                {donations.length}
              </p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="rounded-xl border border-base-300 bg-base-100 p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

            <div className="relative w-full lg:max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/40" />

              <input
                type="text"
                placeholder="Search name, email, district..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input input-bordered w-full pl-10"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Filter className="h-4 w-4 text-base-content/50" />

              {statuses.map((status) => (
                <button
                  key={status}
                  onClick={() => setActiveStatus(status)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition ${
                    activeStatus === status
                      ? "bg-red-600 text-white"
                      : "bg-base-200 text-base-content/70 hover:bg-base-300"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Donation List */}
        <div className="space-y-3">

          {loading ? (
            <div className="flex justify-center rounded-xl bg-base-100 p-16">
              <Loader2 className="h-8 w-8 animate-spin text-red-500" />
            </div>
          ) : paginatedDonations.length === 0 ? (
            <div className="rounded-xl border border-base-300 bg-base-100 py-16 text-center">
              <Droplet className="mx-auto mb-3 h-10 w-10 text-base-content/20" />

              <h3 className="font-semibold">
                No donation requests found
              </h3>

              <p className="mt-1 text-sm text-base-content/50">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            paginatedDonations.map((donation) => (
              <div
                key={donation._id}
                className="rounded-xl border border-base-300 bg-base-100 p-4 transition hover:border-red-300"
              >
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

                  {/* Information */}
                  <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">

                    <div>
                      <p className="mb-1 text-xs text-base-content/50">
                        Recipient
                      </p>

                      <p className="font-semibold">
                        {donation.recipientName || "N/A"}
                      </p>

                      <p className="text-xs text-base-content/50">
                        Requester: {donation.requesterName || "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-xs text-base-content/50">
                        Location
                      </p>

                      <p className="flex items-center gap-1 text-sm">
                        <MapPin className="h-3.5 w-3.5 text-red-500" />
                        {getLocation(donation)}
                      </p>

                      <p className="mt-1 text-xs text-base-content/50">
                        {getHospital(donation)}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-xs text-base-content/50">
                        Blood & Schedule
                      </p>

                      <p className="flex items-center gap-2 font-semibold">
                        <span className="rounded-md bg-red-100 px-2 py-1 text-xs text-red-600">
                          {donation.bloodGroup || "N/A"}
                        </span>
                      </p>

                      <p className="mt-1 text-xs text-base-content/60">
                        {donation.donationDate || "N/A"} ·{" "}
                        {donation.donationTime || "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-xs text-base-content/50">
                        Status
                      </p>

                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          statusStyles[getStatus(donation.status)] ||
                          "bg-base-200 text-base-content"
                        }`}
                      >
                        {getStatus(donation.status)}
                      </span>

                      {donation.status === "inprogress" && (
                        <p className="mt-1 text-xs text-base-content/60">
                          Donor: {donation.donorName || "N/A"}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-base-200 pt-3 xl:border-0 xl:pt-0">

                    <button
                      onClick={() => handleView(donation)}
                      className="btn btn-sm btn-outline"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                      View
                    </button>

                    <button
                      onClick={() => handleEdit(donation)}
                      className="btn btn-sm btn-outline btn-info"
                      title="Edit Donation"
                    >
                      <Pencil className="h-4 w-4" />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDeleteClick(donation)}
                      className="btn btn-sm btn-outline btn-error"
                      title="Delete Donation"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>

                    <select
                      value={getStatus(donation.status)}
                      disabled={updatingStatus === donation._id}
                      onChange={(e) =>
                        handleStatusUpdate(donation, e.target.value)
                      }
                      className="select select-bordered select-sm w-32 capitalize"
                    >
                      <option value="pending">Pending</option>
                      <option value="inprogress">Inprogress</option>
                      <option value="done">Done</option>
                      <option value="canceled">Canceled</option>
                    </select>

                    {updatingStatus === donation._id && (
                      <Loader2 className="h-4 w-4 animate-spin text-red-500" />
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {!loading && filteredDonations.length > 0 && (
          <div className="flex flex-col gap-3 rounded-xl border border-base-300 bg-base-100 p-4 sm:flex-row sm:items-center sm:justify-between">

            <p className="text-sm text-base-content/60">
              Showing{" "}
              {(currentPage - 1) * itemsPerPage + 1}-
              {Math.min(
                currentPage * itemsPerPage,
                filteredDonations.length
              )}{" "}
              of {filteredDonations.length} requests
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
                className="btn btn-sm btn-outline"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>

              <span className="text-sm font-semibold">
                {currentPage} / {Math.max(totalPages, 1)}
              </span>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
                className="btn btn-sm btn-outline"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Details Modal */}
      {viewModal && selectedDonation && (
        <div className="modal modal-open">
          <div className="modal-box max-w-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-bold">
                Donation Details
              </h3>

              <button
                onClick={() => setViewModal(false)}
                className="btn btn-sm btn-circle btn-ghost"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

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
                icon={<MapPin />}
                label="Full Address"
                value={selectedDonation.fullAddress}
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
                value={selectedDonation.donorName}
              />

              <DetailItem
                icon={<Mail />}
                label="Donor Email"
                value={selectedDonation.donorEmail}
              />
            </div>

            <div className="mt-4 rounded-lg bg-base-200 p-4">
              <p className="mb-2 text-xs font-semibold text-base-content/50">
                REQUEST MESSAGE
              </p>

              <p className="text-sm">
                {selectedDonation.requestMessage || "No message provided"}
              </p>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setViewModal(false)}
                className="btn btn-error text-white"
              >
                Close
              </button>
            </div>
          </div>

          <div
            className="modal-backdrop"
            onClick={() => setViewModal(false)}
          />
        </div>
      )}

      {/* Edit Modal */}
      {editModal && selectedDonation && (
        <div className="modal modal-open">
          <div className="modal-box max-w-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-bold">
                Edit Donation Request
              </h3>

              <button
                onClick={() => setEditModal(false)}
                className="btn btn-sm btn-circle btn-ghost"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <FormInput
                  label="Recipient Name"
                  value={formData.recipientName}
                  onChange={(value) =>
                    setFormData({ ...formData, recipientName: value })
                  }
                />

                <FormInput
                  label="Blood Group"
                  value={formData.bloodGroup}
                  onChange={(value) =>
                    setFormData({ ...formData, bloodGroup: value })
                  }
                />

                <FormInput
                  label="District"
                  value={formData.recipientDistrict}
                  onChange={(value) =>
                    setFormData({
                      ...formData,
                      recipientDistrict: value,
                    })
                  }
                />

                <FormInput
                  label="Upazila"
                  value={formData.recipientUpazila}
                  onChange={(value) =>
                    setFormData({
                      ...formData,
                      recipientUpazila: value,
                    })
                  }
                />

                <FormInput
                  label="Hospital"
                  value={formData.recipientHospital}
                  onChange={(value) =>
                    setFormData({
                      ...formData,
                      recipientHospital: value,
                    })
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
                <label className="mb-2 block text-sm font-medium">
                  Request Message
                </label>

                <textarea
                  value={formData.requestMessage}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      requestMessage: e.target.value,
                    })
                  }
                  className="textarea textarea-bordered w-full"
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditModal(false)}
                  className="btn btn-ghost"
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-error text-white"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle className="h-4 w-4" />
                  )}

                  Update Request
                </button>
              </div>
            </form>
          </div>

          <div
            className="modal-backdrop"
            onClick={() => !saving && setEditModal(false)}
          />
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal && selectedDonation && (
        <div className="modal modal-open">
          <div className="modal-box max-w-md text-center">

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>

            <h3 className="text-xl font-bold">
              Delete Donation Request?
            </h3>

            <p className="mt-3 text-sm text-base-content/60">
              Are you sure you want to delete the donation request of{" "}
              <span className="font-semibold text-base-content">
                {selectedDonation.recipientName}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-center gap-3">
              <button
                onClick={() => setDeleteModal(false)}
                disabled={deleting}
                className="btn btn-ghost"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="btn btn-error text-white"
              >
                {deleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}

                Delete
              </button>
            </div>
          </div>

          <div
            className="modal-backdrop"
            onClick={() => !deleting && setDeleteModal(false)}
          />
        </div>
      )}
    </div>
  );
}

// Details component
function DetailItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
}) {
  return (
    <div className="rounded-lg border border-base-300 p-3">
      <div className="mb-1 flex items-center gap-2 text-base-content/50">
        <span className="text-red-500 [&>svg]:h-4 [&>svg]:w-4">
          {icon}
        </span>

        <span className="text-xs">{label}</span>
      </div>

      <p className="break-words text-sm font-semibold">
        {value || "Not provided"}
      </p>
    </div>
  );
}

// Form input component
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
      <label className="mb-2 block text-sm font-medium">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input input-bordered w-full"
      />
    </div>
  );
}