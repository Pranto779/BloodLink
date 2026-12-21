"use client";

import { useCallback, useEffect, useState } from "react";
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
  Mail,
  Droplet,
  User,
  Phone,
} from "lucide-react";
import { toast } from "sonner";

type UserRole = "donor" | "volunteer" | "admin";

interface IUser {
  _id: string;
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
  status?: string;
  createdAt?: string;
}

const roleConfig = {
  admin: {
    icon: ShieldCheck,
    active: "bg-purple-50 text-purple-700 border-purple-200",
  },
  donor: {
    icon: Heart,
    active: "bg-red-50 text-red-600 border-red-200",
  },
  volunteer: {
    icon: HandHeart,
    active: "bg-blue-50 text-blue-700 border-blue-200",
  },
};

export default function AllUsersPage() {
  const [users, setUsers] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  // Fetch All Users
  const fetchUsers = useCallback(async () => {
    try {
      if (!process.env.NEXT_PUBLIC_API_URL) {
        throw new Error("API URL is not configured");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/users`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch users: ${response.status}`);
      }

      const result = await response.json();

      const userData = Array.isArray(result)
        ? result
        : result.users || result.data || [];

      setUsers(userData);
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
    void fetchUsers();
  }, [fetchUsers]);

  // Retry
  const handleRetry = () => {
    setLoading(true);
    setError(false);
    void fetchUsers();
  };

  // Update User Role
  const handleRoleChange = async (
    userId: string,
    newRole: UserRole
  ) => {
    const previousUser = users.find(
      (user) => user._id === userId
    );

    if (!previousUser || previousUser.role === newRole) return;

    try {
      if (!process.env.NEXT_PUBLIC_API_URL) {
        throw new Error("API URL is not configured");
      }

      setUpdatingId(userId);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            role: newRole,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Role update failed");
      }

      setUsers((prev) =>
        prev.map((user) =>
          user._id === userId
            ? { ...user, role: newRole }
            : user
        )
      );

      toast.success(
        `${previousUser.name}'s role updated successfully`
      );
    } catch (err) {
      console.error("Role Update Error:", err);
      toast.error("Failed to update user role");
    } finally {
      setUpdatingId(null);
    }
  };

  // Search & Filter
  const filteredUsers = users.filter((user) => {
    const searchValue = search.toLowerCase();

    const matchesSearch = [
      user.name,
      user.email,
      user.phone,
      user.bloodGroup,
      user.district,
      user.upazila,
    ].some((value) =>
      value?.toLowerCase().includes(searchValue)
    );

    const matchesRole =
      filterRole === "all" || user.role === filterRole;

    return matchesSearch && matchesRole;
  });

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
          className="flex items-center gap-2 rounded-lg bg-red-500 px-5 py-2 text-sm font-semibold text-white hover:bg-red-600"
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
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-red-500">
            <Users size={17} />
            User Management
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            All Users
          </h1>

          <p className="mt-1 text-xs text-gray-500">
            Manage users and their roles.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2">
          <Users size={18} className="text-red-500" />

          <div>
            <p className="text-[10px] text-gray-400">
              TOTAL USERS
            </p>
            <p className="text-base font-bold text-gray-800">
              {users.length}
            </p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-2 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-red-400"
          />
        </div>

        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-xs outline-none focus:border-red-400"
        >
          <option value="all">All Roles</option>
          <option value="donor">Donor</option>
          <option value="volunteer">Volunteer</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {/* User Directory */}
      <div className="space-y-3">

        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-gray-800">
            User Directory
          </h2>

          <span className="text-xs text-gray-400">
            {filteredUsers.length} users found
          </span>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white py-12 text-center">
            <Users
              size={32}
              className="mx-auto mb-2 text-gray-300"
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
            {filteredUsers.map((user) => {
              return (
                <div
                  key={user._id}
                  className="group flex min-w-0 flex-col gap-3 rounded-lg border border-gray-200 bg-white px-3 py-3 shadow-sm transition hover:border-red-200 hover:shadow-md lg:flex-row lg:items-center lg:gap-4"
                >
                  {/* User */}
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 lg:min-w-[180px]">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-red-50 text-red-500">
                      {user.image || user.avatar ? (
                        <img
                          src={user.image || user.avatar}
                          alt={user.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User size={18} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-xs font-bold text-gray-800">
                        {user.name || "Unknown User"}
                      </h3>

                      <p className="truncate text-[10px] text-gray-400">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-gray-500 lg:w-[150px] lg:shrink-0">
                    <MapPin
                      size={14}
                      className="shrink-0 text-red-400"
                    />

                    <span className="truncate">
                      {user.district || "N/A"}
                      {user.upazila ? `, ${user.upazila}` : ""}
                    </span>
                  </div>

                  {/* Blood Group */}
                  <div className="flex items-center lg:w-[75px] lg:shrink-0">
                    <span className="rounded-md bg-red-50 px-2.5 py-1 text-xs font-bold text-red-600">
                      {user.bloodGroup || "N/A"}
                    </span>
                  </div>

                  {/* Phone */}
                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-gray-500 lg:w-[120px] lg:shrink-0">
                    <Phone
                      size={13}
                      className="shrink-0 text-gray-400"
                    />

                    <span className="truncate">
                      {user.phone || "Not available"}
                    </span>
                  </div>

                  {/* Role Buttons */}
                  <div className="flex items-center gap-1.5 border-t border-gray-100 pt-2 lg:w-[225px] lg:shrink-0 lg:justify-end lg:border-0 lg:pt-0">
                    {(
                      ["donor", "volunteer", "admin"] as UserRole[]
                    ).map((role) => {
                      const Icon = roleConfig[role].icon;
                      const active = user.role === role;

                      return (
                        <button
                          key={role}
                          type="button"
                          disabled={
                            updatingId === user._id || active
                          }
                          onClick={() =>
                            handleRoleChange(user._id, role)
                          }
                          title={`Change role to ${role}`}
                          className={`flex flex-1 items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-[10px] font-semibold capitalize transition lg:flex-none ${
                            active
                              ? roleConfig[role].active
                              : "border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
                          } disabled:cursor-not-allowed`}
                        >
                          {updatingId === user._id && !active ? (
                            <Loader2
                              size={12}
                              className="animate-spin"
                            />
                          ) : (
                            <Icon size={12} />
                          )}

                          {role}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}