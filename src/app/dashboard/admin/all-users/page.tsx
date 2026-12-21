"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Users,
  Search,
  ShieldCheck,
  Heart,
  HandHeart,
  MapPin,
  Loader2,
  AlertCircle,
  RefreshCw,
  User,
  Phone,
  MoreVertical,
  Ban,
  Unlock,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";

type UserRole = "donor" | "volunteer" | "admin";
type UserStatus = "active" | "blocked";

interface IUser {
  id: string;
  _id?: string;
  name: string;
  email: string;
  image?: string;
  avatar?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  division?: string;
  phone?: string;
  role: UserRole;
  status?: UserStatus;
  createdAt?: string;
}

const roleConfig = {
  admin: {
    icon: ShieldCheck,
    style: "bg-purple-50 text-purple-700 border-purple-200",
  },
  donor: {
    icon: Heart,
    style: "bg-red-50 text-red-600 border-red-200",
  },
  volunteer: {
    icon: HandHeart,
    style: "bg-blue-50 text-blue-700 border-blue-200",
  },
};

const ITEMS_PER_PAGE = 8;

export default function AllUsersPage() {
  const [users, setUsers] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterRole, setFilterRole] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const [confirmUser, setConfirmUser] = useState<IUser | null>(null);
  const [confirmAction, setConfirmAction] = useState<
    "block" | "unblock" | null
  >(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // Fetch All Users
  const fetchUsers = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/users`, {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error(
          result.message || result.error || "Failed to fetch users"
        );
      }

      const userData: IUser[] = Array.isArray(result)
        ? result
        : result.users || result.data || [];

      const normalizedUsers: IUser[] = userData.map((user) => ({
        ...user,
        id: user.id || user._id || "",
        status:
          String(user.status || "active").toLowerCase().trim() === "blocked"
            ? "blocked"
            : "active",
        role: user.role || "donor",
      }));

      setUsers(normalizedUsers);
      setError(false);
    } catch (err) {
      console.error("Fetch Users Error:", err);
      setError(true);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  useEffect(() => {
    void (async () => {
      await fetchUsers();
    })();
  }, [fetchUsers]);

  // Retry
  const handleRetry = () => {
    setLoading(true);
    setError(false);
    void fetchUsers();
  };

  // Update User Role
  const handleRoleChange = async (
    user: IUser,
    newRole: UserRole
  ) => {
    if (user.role === newRole || !user.id || updatingId) return;

    try {
      setUpdatingId(user.id);

      const response = await fetch(
        `${API_URL}/users/${encodeURIComponent(user.id)}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            role: newRole,
          }),
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message || result.error || "Role update failed"
        );
      }

      // Immediately update UI
      setUsers((prev) =>
        prev.map((item) =>
          item.id === user.id
            ? { ...item, role: newRole }
            : item
        )
      );

      toast.success(`${user.name}'s role changed to ${newRole}`);
    } catch (err) {
      console.error("Role Update Error:", err);

      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to update user role"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Open Status Confirmation
  const handleStatusConfirm = (
    user: IUser,
    action: "block" | "unblock"
  ) => {
    setConfirmUser(user);
    setConfirmAction(action);
    setOpenMenu(null);
  };

  // Update User Status
  const handleStatusChange = async () => {
    if (!confirmUser || !confirmAction || updatingId || !confirmUser.id) {
      return;
    }

    const selectedUser = confirmUser;

    const newStatus: UserStatus =
      confirmAction === "block" ? "blocked" : "active";

    try {
      setUpdatingId(selectedUser.id);

      const response = await fetch(
        `${API_URL}/users/${encodeURIComponent(selectedUser.id)}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.message || result.error || "Status update failed"
        );
      }

      // Immediately update UI
      setUsers((prev) =>
        prev.map((item) =>
          item.id === selectedUser.id
            ? { ...item, status: newStatus }
            : item
        )
      );

      setConfirmUser(null);
      setConfirmAction(null);

      toast.success(`${selectedUser.name} has been ${newStatus}`);
    } catch (err) {
      console.error("Status Update Error:", err);

      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to update user status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Search and Filter
  const filteredUsers = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return users.filter((user) => {
      const matchesSearch =
        !searchValue ||
        [
          user.name,
          user.email,
          user.phone,
          user.bloodGroup,
          user.district,
          user.upazila,
        ].some((value) => value?.toLowerCase().includes(searchValue));

      const status = user.status || "active";

      const matchesStatus =
        filterStatus === "all" || status === filterStatus;

      const matchesRole =
        filterRole === "all" || user.role === filterRole;

      return matchesSearch && matchesStatus && matchesRole;
    });
  }, [users, search, filterStatus, filterRole]);

  // Pagination
  const totalPages = Math.ceil(
    filteredUsers.length / ITEMS_PER_PAGE
  );

  const safePage = Math.min(currentPage, Math.max(totalPages, 1));

  const paginatedUsers = filteredUsers.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  // Summary
  const activeUsers = users.filter(
    (user) => (user.status || "active") === "active"
  ).length;

  const blockedUsers = users.filter(
    (user) => user.status === "blocked"
  ).length;

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-red-500" />
        <p className="text-sm text-gray-500">Loading users...</p>
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <AlertCircle className="h-9 w-9 text-red-500" />

        <div>
          <h2 className="font-bold text-gray-800">
            Failed to Load Users
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Please check your API connection.
          </p>
        </div>

        <button
          onClick={handleRetry}
          className="flex items-center gap-2 rounded-lg !bg-red-500 px-5 py-2 text-sm font-semibold !text-white hover:!bg-red-600"
        >
          <RefreshCw size={15} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5 pb-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-red-500">
            <Users size={17} />
            User Management
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            All Users
          </h1>

          <p className="mt-1 text-xs text-gray-500">
            Manage users, roles and account status.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          {/* Total Users */}
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2">
            <Users size={17} className="text-red-500" />

            <div>
              <p className="text-[10px] text-gray-400">
                TOTAL USERS
              </p>

              <p className="text-sm font-bold text-gray-800">
                {users.length}
              </p>
            </div>
          </div>

          {/* Active Users */}
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2">
            <CheckCircle size={17} className="text-green-600" />

            <div>
              <p className="text-[10px] text-green-600">
                ACTIVE
              </p>

              <p className="text-sm font-bold text-green-700">
                {activeUsers}
              </p>
            </div>
          </div>

          {/* Blocked Users */}
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2">
            <ShieldAlert size={17} className="text-red-500" />

            <div>
              <p className="text-[10px] text-red-500">
                BLOCKED
              </p>

              <p className="text-sm font-bold text-red-600">
                {blockedUsers}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Search and Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">

          {/* Search */}
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search name, email, phone or location..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-red-400 focus:bg-white"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">

            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs outline-none focus:border-red-400"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="blocked">Blocked</option>
            </select>

            <select
              value={filterRole}
              onChange={(e) => {
                setFilterRole(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs outline-none focus:border-red-400"
            >
              <option value="all">All Roles</option>
              <option value="donor">Donor</option>
              <option value="volunteer">Volunteer</option>
              <option value="admin">Admin</option>
            </select>

          </div>
        </div>
      </div>

      {/* User Directory */}
      <div className="space-y-3">

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-gray-800">
              User Directory
            </h2>

            <p className="mt-0.5 text-[11px] text-gray-400">
              Manage all registered users
            </p>
          </div>

          <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
            {filteredUsers.length} users found
          </span>
        </div>

        {paginatedUsers.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white py-14 text-center">
            <Users
              size={34}
              className="mx-auto mb-3 text-gray-300"
            />

            <h3 className="text-sm font-semibold text-gray-700">
              No Users Found
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              Try another search or filter.
            </p>
          </div>
        ) : (
          <div className="space-y-2">

            {paginatedUsers.map((user) => {
              const RoleIcon = roleConfig[user.role]?.icon || User;

              const status = user.status || "active";
              const isUpdating = updatingId === user.id;

              return (
                <div
                  key={user.id || user.email}
                  className="group relative flex min-w-0 flex-col gap-3 rounded-xl border border-gray-200 bg-white px-3 py-3 shadow-sm transition hover:border-red-200 hover:shadow-md sm:px-4 lg:flex-row lg:items-center lg:gap-4"
                >

                  {/* User Information */}
                  <div className="flex min-w-0 flex-1 items-center gap-3">

                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-gray-100 bg-red-50">
                      {user.image || user.avatar ? (
                        <Image
                          src={user.image || user.avatar || ""}
                          alt={user.name || "User"}
                          width={40}
                          height={40}
                          unoptimized
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-red-500">
                          <User size={19} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-gray-800">
                        {user.name || "Unknown User"}
                      </h3>

                      <p className="truncate text-[11px] text-gray-400">
                        {user.email}
                      </p>
                    </div>

                  </div>

                  {/* Location */}
                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-gray-500 lg:w-[155px] lg:shrink-0">
                    <MapPin
                      size={14}
                      className="shrink-0 text-red-400"
                    />

                    <span className="truncate">
                      {user.district || "N/A"}
                      {user.upazila ? `, ${user.upazila}` : ""}
                    </span>
                  </div>

                  {/* Phone */}
                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-gray-500 lg:w-[125px] lg:shrink-0">
                    <Phone
                      size={13}
                      className="shrink-0 text-gray-400"
                    />

                    <span className="truncate">
                      {user.phone || "Not available"}
                    </span>
                  </div>

                  {/* Blood Group */}
                  <div className="flex items-center gap-2 lg:w-[75px] lg:shrink-0">
                    <span className="rounded-md border border-red-100 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-600">
                      {user.bloodGroup || "N/A"}
                    </span>
                  </div>

                  {/* Role Update and Status */}
                  <div className="flex flex-wrap items-center gap-2 lg:w-[230px] lg:shrink-0">

                    {/* Role Badge */}
                    <span
                      className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold capitalize ${
                        roleConfig[user.role]?.style ||
                        "bg-gray-50 text-gray-600 border-gray-200"
                      }`}
                    >
                      <RoleIcon size={12} />
                      {user.role}
                    </span>

                    {/* Role Update Dropdown */}
                    <select
                      value={user.role}
                      disabled={isUpdating}
                      onChange={(e) =>
                        void handleRoleChange(
                          user,
                          e.target.value as UserRole
                        )
                      }
                      aria-label={`Update role for ${user.name}`}
                      className="max-w-[115px] rounded-md border border-gray-200 bg-white px-2 py-1.5 text-[10px] font-semibold text-gray-700 outline-none transition focus:border-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="donor">Donor</option>
                      <option value="volunteer">Volunteer</option>
                      <option value="admin">Admin</option>
                    </select>

                    {/* Status Badge */}
                    <span
                      className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-semibold capitalize ${
                        status === "active"
                          ? "border-green-200 bg-green-50 text-green-700"
                          : "border-red-200 bg-red-50 text-red-600"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          status === "active"
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      />

                      {status}
                    </span>

                  </div>

                  {/* Actions */}
                  <div className="relative flex items-center justify-end border-t border-gray-100 pt-2 lg:w-[55px] lg:shrink-0 lg:border-0 lg:pt-0">

                    {isUpdating ? (
                      <div className="flex h-9 w-9 items-center justify-center">
                        <Loader2
                          size={18}
                          className="animate-spin text-red-500"
                        />
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenu(
                              openMenu === user.id ? null : user.id
                            )
                          }
                          className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                            openMenu === user.id
                              ? "border-red-200 bg-red-50 text-red-600"
                              : "border-gray-200 bg-white text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          }`}
                          aria-label="User actions"
                        >
                          <MoreVertical size={18} />
                        </button>

                        {openMenu === user.id && (
                          <>
                            <button
                              type="button"
                              className="fixed inset-0 z-20 cursor-default"
                              onClick={() => setOpenMenu(null)}
                              aria-label="Close menu"
                            />

                            <div className="absolute right-0 top-11 z-30 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl">

                              {status === "active" ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStatusConfirm(user, "block")
                                  }
                                  className="flex w-full items-center gap-2 rounded-lg !bg-red-50 px-3 py-2.5 text-left text-xs font-semibold !text-red-700 transition hover:!bg-red-100"
                                >
                                  <Ban size={15} />
                                  Block User
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStatusConfirm(user, "unblock")
                                  }
                                  className="flex w-full items-center gap-2 rounded-lg !bg-green-50 px-3 py-2.5 text-left text-xs font-semibold !text-green-700 transition hover:!bg-green-100"
                                >
                                  <Unlock size={15} />
                                  Unblock User
                                </button>
                              )}

                            </div>
                          </>
                        )}
                      </>
                    )}

                  </div>

                </div>
              );
            })}

          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredUsers.length > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs text-gray-500">
            Showing{" "}
            {(safePage - 1) * ITEMS_PER_PAGE + 1} -{" "}
            {Math.min(
              safePage * ITEMS_PER_PAGE,
              filteredUsers.length
            )}{" "}
            of {filteredUsers.length} users
          </p>

          <div className="flex items-center gap-2">

            <button
              disabled={safePage === 1}
              onClick={() =>
                setCurrentPage(Math.max(safePage - 1, 1))
              }
              className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={14} />
              Previous
            </button>

            <span className="min-w-[65px] text-center text-xs font-semibold text-gray-700">
              {safePage} / {Math.max(totalPages, 1)}
            </span>

            <button
              disabled={safePage >= totalPages}
              onClick={() =>
                setCurrentPage(safePage + 1)
              }
              className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={14} />
            </button>

          </div>
        </div>
      )}

      {/* Block / Unblock Confirmation Modal */}
      {confirmUser && confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">

          <div className="w-full max-w-sm rounded-2xl !bg-white p-6 shadow-2xl">

            <div
              className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${
                confirmAction === "block"
                  ? "bg-red-50 text-red-500"
                  : "bg-green-50 text-green-600"
              }`}
            >
              {confirmAction === "block" ? (
                <Ban size={26} />
              ) : (
                <Unlock size={26} />
              )}
            </div>

            <h3 className="text-center text-lg font-bold text-gray-800">
              {confirmAction === "block"
                ? "Block User?"
                : "Unblock User?"}
            </h3>

            <p className="mt-2 text-center text-sm text-gray-500">
              Are you sure you want to{" "}
              {confirmAction === "block" ? "block" : "unblock"}{" "}
              <span className="font-semibold text-gray-800">
                {confirmUser.name}
              </span>
              ?
            </p>

            <div className="mt-6 flex w-full gap-3">

              <button
                type="button"
                onClick={() => {
                  setConfirmUser(null);
                  setConfirmAction(null);
                }}
                disabled={updatingId !== null}
                className="flex flex-1 items-center justify-center rounded-lg border border-gray-200 !bg-white px-4 py-2.5 text-sm font-semibold !text-gray-600 transition hover:!bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleStatusChange}
                disabled={updatingId !== null}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold !text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  confirmAction === "block"
                    ? "!bg-red-500 hover:!bg-red-600"
                    : "!bg-green-600 hover:!bg-green-700"
                }`}
              >
                {updatingId !== null ? (
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <>
                    {confirmAction === "block" ? (
                      <Ban size={15} />
                    ) : (
                      <Unlock size={15} />
                    )}

                    Confirm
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