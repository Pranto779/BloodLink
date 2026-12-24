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
import {
  getUsers,
  updateUserRole,
  updateUserStatus,
} from "@/services/users.service";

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
    style: "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700",
  },
  donor: {
    icon: Heart,
    style: "bg-[#FEE2E2] text-[#B91C1C] border-red-200/70 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/60",
  },
  volunteer: {
    icon: HandHeart,
    style: "bg-blue-50 text-blue-700 border-blue-200/70 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-900/50",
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

  // Fetch All Users
  const fetchUsers = useCallback(async () => {
    try {
      const response = await getUsers();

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
  }, []);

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

      const response = await updateUserRole(user.id, {
        role: newRole,
      });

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

      const response = await updateUserStatus(selectedUser.id, {
        status: newStatus,
      });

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
        <Loader2 className="h-8 w-8 animate-spin text-[#DC2626]" />
        <p className="text-sm text-muted-foreground">Loading users...</p>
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
          <h2 className="font-bold tracking-tight text-zinc-900 dark:text-white">
            Failed to Load Users
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Please check your API connection.
          </p>
        </div>

        <button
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
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#DC2626]">
            <Users size={15} />
            User Management
          </div>

          <h1 className="text-2xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-3xl dark:text-white">
            All Users
          </h1>

          <p className="mt-1.5 text-sm text-muted-foreground">
            Manage users, roles and account status.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:flex-wrap">

          {/* Total Users */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-border/90 bg-card px-3.5 py-3 shadow-[0_1px_2px_rgba(24,24,27,0.03)] lg:min-w-[120px]">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
              <Users size={16} />
            </div>

            <div>
              <p className="text-[9px] font-bold tracking-wide text-muted-foreground uppercase">
                Total Users
              </p>

              <p className="text-lg font-extrabold leading-tight text-zinc-900 dark:text-white">
                {users.length}
              </p>
            </div>
          </div>

          {/* Active Users */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200/70 bg-emerald-50/70 px-3.5 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/25 lg:min-w-[120px]">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-[#16A34A] dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle size={16} />
            </div>

            <div>
              <p className="text-[9px] font-bold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
                Active
              </p>

              <p className="text-lg font-extrabold leading-tight text-[#16A34A] dark:text-emerald-300">
                {activeUsers}
              </p>
            </div>
          </div>

          {/* Blocked Users */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-red-200/70 bg-red-50/70 px-3.5 py-3 dark:border-red-900/50 dark:bg-red-950/25 lg:min-w-[120px]">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/50 dark:text-red-300">
              <ShieldAlert size={16} />
            </div>

            <div>
              <p className="text-[9px] font-bold tracking-wide text-[#B91C1C] uppercase dark:text-red-300">
                Blocked
              </p>

              <p className="text-lg font-extrabold leading-tight text-[#DC2626] dark:text-red-300">
                {blockedUsers}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Search and Filters */}
      <div className="rounded-2xl border border-border/90 bg-card p-3 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">

          {/* Search */}
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
            />

            <input
              type="text"
              placeholder="Search name, email, phone or location..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="h-11 w-full rounded-xl border border-input bg-white pr-3 pl-9 text-xs font-medium text-zinc-900 shadow-xs outline-none transition-all placeholder:text-zinc-400 hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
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
              className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-white px-3 text-xs font-semibold text-zinc-800 shadow-xs outline-none transition-all hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 sm:min-w-[130px] sm:flex-none dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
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
              className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-white px-3 text-xs font-semibold text-zinc-800 shadow-xs outline-none transition-all hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 sm:min-w-[130px] sm:flex-none dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900"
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

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-white">
              User Directory
            </h2>

            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Manage all registered users
            </p>
          </div>

          <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground ring-1 ring-border ring-inset">
            {filteredUsers.length} users found
          </span>
        </div>

        {paginatedUsers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-red-200/80 bg-card py-14 text-center dark:border-red-900/50">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
              <Users size={22} />
            </div>

            <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
              No Users Found
            </h3>

            <p className="mt-1 text-xs text-muted-foreground">
              Try another search or filter.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">

            {paginatedUsers.map((user) => {
              const RoleIcon = roleConfig[user.role]?.icon || User;

              const status = user.status || "active";
              const isUpdating = updatingId === user.id;

              return (
                <div
                  key={user.id || user.email}
                  className="group relative flex min-w-0 flex-col gap-3 rounded-2xl border border-border/80 bg-card px-3.5 py-3.5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] transition-all hover:border-red-200 hover:shadow-md sm:px-4 lg:flex-row lg:items-center lg:gap-4 dark:hover:border-red-900"
                >

                  {/* User Information */}
                  <div className="flex min-w-0 flex-1 items-center gap-3">

                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-red-200/60 bg-[#FEE2E2] dark:border-red-900/60 dark:bg-red-950/40">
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
                        <div className="flex h-full w-full items-center justify-center text-[#DC2626] dark:text-red-300">
                          <User size={18} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                        {user.name || "Unknown User"}
                      </h3>

                      <p className="truncate text-[11px] text-muted-foreground">
                        {user.email}
                      </p>
                    </div>

                  </div>

                  {/* Location */}
                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground lg:w-[155px] lg:shrink-0">
                    <MapPin
                      size={14}
                      className="shrink-0 text-[#DC2626] dark:text-red-300"
                    />

                    <span className="truncate">
                      {user.district || "N/A"}
                      {user.upazila ? `, ${user.upazila}` : ""}
                    </span>
                  </div>

                  {/* Phone */}
                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground lg:w-[125px] lg:shrink-0">
                    <Phone
                      size={13}
                      className="shrink-0 text-muted-foreground"
                    />

                    <span className="truncate">
                      {user.phone || "Not available"}
                    </span>
                  </div>

                  {/* Blood Group */}
                  <div className="flex items-center gap-2 lg:w-[75px] lg:shrink-0">
                    <span className="rounded-lg border border-red-200/70 bg-[#FEE2E2] px-2.5 py-1 text-xs font-extrabold text-[#B91C1C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                      {user.bloodGroup || "N/A"}
                    </span>
                  </div>

                  {/* Role Update and Status */}
                  <div className="flex flex-wrap items-center gap-2 lg:w-[230px] lg:shrink-0">

                    {/* Role Badge */}
                    <span
                      className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold capitalize ${
                        roleConfig[user.role]?.style ||
                        "bg-muted text-muted-foreground border-border"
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
                      className="h-8 max-w-[115px] rounded-lg border border-input bg-white px-2 text-[10px] font-semibold text-zinc-700 outline-none transition hover:border-red-200 focus:border-[#DC2626] focus:ring-2 focus:ring-red-500/15 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-900 dark:text-zinc-200"
                    >
                      <option value="donor">Donor</option>
                      <option value="volunteer">Volunteer</option>
                      <option value="admin">Admin</option>
                    </select>

                    {/* Status Badge */}
                    <span
                      className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold capitalize ${
                        status === "active"
                          ? "border-emerald-200/70 bg-emerald-50 text-[#16A34A] dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
                          : "border-red-200/70 bg-[#FEE2E2] text-[#B91C1C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          status === "active"
                            ? "bg-[#16A34A]"
                            : "bg-[#DC2626]"
                        }`}
                      />

                      {status}
                    </span>

                  </div>

                  {/* Actions */}
                  <div className="relative flex items-center justify-end border-t border-border/80 pt-2 lg:w-[55px] lg:shrink-0 lg:border-0 lg:pt-0">

                    {isUpdating ? (
                      <div className="flex h-9 w-9 items-center justify-center">
                        <Loader2
                          size={18}
                          className="animate-spin text-[#DC2626]"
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
                          className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                            openMenu === user.id
                              ? "border-red-200 bg-red-50 text-[#DC2626]"
                              : "border-border bg-card text-muted-foreground hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:hover:bg-red-950/25"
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

                            <div className="absolute top-11 right-0 z-30 w-48 overflow-hidden rounded-2xl border border-border bg-card p-1.5 shadow-xl shadow-zinc-950/10">

                              {status === "active" ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStatusConfirm(user, "block")
                                  }
                                  className="flex w-full items-center gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-left text-xs font-bold text-[#B91C1C] transition hover:bg-[#FEE2E2] dark:bg-red-950/30 dark:text-red-300 dark:hover:bg-red-950/50"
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
                                  className="flex w-full items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-left text-xs font-bold text-[#16A34A] transition hover:bg-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-950/50"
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
        <div className="flex flex-col gap-3 rounded-2xl border border-border/90 bg-card p-3.5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs text-muted-foreground">
            Showing{" "}
            <span className="font-bold text-zinc-700 dark:text-zinc-200">
              {(safePage - 1) * ITEMS_PER_PAGE + 1} -{" "}
              {Math.min(
                safePage * ITEMS_PER_PAGE,
                filteredUsers.length
              )}
            </span>{" "}
            of{" "}
            <span className="font-bold text-zinc-700 dark:text-zinc-200">
              {filteredUsers.length}
            </span>{" "}
            users
          </p>

          <div className="flex items-center gap-2">

            <button
              disabled={safePage === 1}
              onClick={() =>
                setCurrentPage(Math.max(safePage - 1, 1))
              }
              className="flex h-9 items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-red-950/25"
            >
              <ChevronLeft size={14} />
              Previous
            </button>

            <span className="min-w-[65px] text-center text-xs font-bold text-zinc-700 dark:text-zinc-200">
              {safePage} / {Math.max(totalPages, 1)}
            </span>

            <button
              disabled={safePage >= totalPages}
              onClick={() =>
                setCurrentPage(safePage + 1)
              }
              className="flex h-9 items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-red-950/25"
            >
              Next
              <ChevronRight size={14} />
            </button>

          </div>
        </div>
      )}

      {/* Block / Unblock Confirmation Modal */}
      {confirmUser && confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 p-4 backdrop-blur-sm">

          <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 shadow-2xl shadow-zinc-950/25">

            <div
              className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${
                confirmAction === "block"
                  ? "bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300"
                  : "bg-emerald-50 text-[#16A34A] dark:bg-emerald-950/30 dark:text-emerald-300"
              }`}
            >
              {confirmAction === "block" ? (
                <Ban size={26} />
              ) : (
                <Unlock size={26} />
              )}
            </div>

            <h3 className="text-center text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
              {confirmAction === "block"
                ? "Block User?"
                : "Unblock User?"}
            </h3>

            <p className="mt-2 text-center text-sm leading-6 text-muted-foreground">
              Are you sure you want to{" "}
              {confirmAction === "block" ? "block" : "unblock"}{" "}
              <span className="font-bold text-zinc-800 dark:text-zinc-100">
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
                className="flex h-11 flex-1 items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-semibold text-zinc-700 transition hover:bg-muted disabled:opacity-50 dark:text-zinc-200"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleStatusChange}
                disabled={updatingId !== null}
                className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  confirmAction === "block"
                    ? "bg-[#DC2626] hover:bg-[#B91C1C]"
                    : "bg-[#16A34A] hover:bg-green-700"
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