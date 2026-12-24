"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";

import {
  Users,
  HandCoins,
  Droplet,
  ArrowRight,
  CalendarDays,
  Clock,
  Eye,
  MapPin,
  RefreshCw,
  AlertTriangle,
  PlusCircle,
  Inbox,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { FundingHistoryCard } from "@/components/dashboard/funding-history-card";
import { cn } from "@/lib/utils";

import { getDashboardStats } from "@/services/dashboard.service";
import { getUsers } from "@/services/users.service";

import type {
  DashboardRecentRequest,
  DashboardStatsResponse,
} from "@/lib/types";

const REFRESH_INTERVAL_MS = 30_000;

// Format Currency
function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format Date
function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// Format Updated Time
function formatUpdatedAt(value: Date) {
  return value.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

// Get Donor Count
async function fetchTotalDonors(): Promise<number> {
  try {
    const response = await getUsers();

    if (!response.ok) {
      throw new Error("Failed to load users");
    }

    const result = await response.json();

    // Support common API response formats
    const users = Array.isArray(result)
      ? result
      : Array.isArray(result.users)
        ? result.users
        : Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.result)
            ? result.result
            : [];

    return users.filter(
      (user: { role?: string }) =>
        user.role?.toLowerCase() === "donor",
    ).length;
  } catch (error) {
    console.error("Failed to fetch donor count:", error);
    return 0;
  }
}

// Loading Skeleton
function DonorDashboardSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-7 w-52" />
          <Skeleton className="h-4 w-64" />
        </div>

        <Skeleton className="h-9 w-24 rounded-lg" />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-20 rounded-xl" />
        ))}
      </div>

      <div className="rounded-xl border bg-white p-4">
        <Skeleton className="mb-4 h-5 w-48" />

        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

// Slim Horizontal Static Card
function OverviewCard({
  title,
  value,
  description,
  icon: Icon,
  iconClassName,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  iconClassName: string;
}) {
  return (
    <Card className="border-gray-200/80 shadow-sm transition-all duration-200 hover:border-gray-300 hover:shadow-md">
      <CardContent className="flex items-center gap-3 px-3 py-3">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset",
            iconClassName,
          )}
        >
          <Icon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-gray-500">
            {title}
          </p>

          <h3 className="mt-0.5 truncate text-lg font-bold text-gray-900">
            {value}
          </h3>

          <p className="truncate text-[11px] text-gray-400">
            {description}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// Slim Horizontal Donation Request Card
function RequestCard({
  request,
}: {
  request: DashboardRecentRequest;
}) {
  const location = [
    request.recipientUpazila,
    request.recipientDistrict,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="rounded-xl border border-gray-200 bg-white px-3 py-3 transition-all duration-200 hover:border-gray-300 hover:shadow-sm sm:px-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Recipient */}
        <div className="flex min-w-0 items-center gap-3 sm:w-[25%]">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-sm font-bold text-red-700 ring-1 ring-inset ring-red-100">
            {request.bloodGroup || "—"}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">
              {request.recipientName || "Recipient"}
            </p>

            <p className="truncate text-xs text-gray-500">
              {request.hospitalName || "Hospital not provided"}
            </p>
          </div>
        </div>

        {/* Location */}
        <div className="flex min-w-0 items-center gap-2 text-xs text-gray-600 sm:w-[23%]">
          <MapPin className="h-4 w-4 shrink-0 text-red-500" />

          <span className="truncate">
            {location || "Location not provided"}
          </span>
        </div>

        {/* Date & Time */}
        <div className="flex items-center gap-2 text-xs text-gray-600 sm:w-[20%]">
          <CalendarDays className="h-4 w-4 shrink-0 text-gray-400" />

          <div className="min-w-0">
            <p>{formatDate(request.donationDate)}</p>

            {request.donationTime && (
              <p className="mt-0.5 flex items-center gap-1 text-gray-400">
                <Clock className="h-3 w-3" />
                {request.donationTime}
              </p>
            )}
          </div>
        </div>

        {/* Status & Action */}
        <div className="flex items-center justify-between gap-3 sm:w-[32%] sm:justify-end">
          <StatusBadge status={request.status} />

          <Link
            href={`/dashboard/donor/my-donation-requests/${request._id}`}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs font-medium text-gray-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </Link>
        </div>
      </div>

      {/* Donor Information */}
      {request.status === "inprogress" && request.donorName && (
        <div className="mt-2 border-t border-gray-100 pt-2 text-xs text-blue-600">
          Donor: {request.donorName}
          {request.donorEmail ? ` • ${request.donorEmail}` : ""}
        </div>
      )}
    </div>
  );
}

// Main Dashboard
export function DonorDashboard({
  donorName,
}: {
  donorName: string;
}) {
  const [data, setData] =
    useState<DashboardStatsResponse | null>(null);

  const [totalDonors, setTotalDonors] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  // Fetch Dashboard Data
  const load = useCallback(async (background = false) => {
    const requestId = ++requestIdRef.current;

    abortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;

    if (background) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      // Load dashboard data and donor count together
      const [res, donorCount] = await Promise.all([
        getDashboardStats(controller.signal),
        fetchTotalDonors(),
      ]);

      const json = await res.json().catch(() => ({}));

      if (requestId !== requestIdRef.current) return;

      if (res.status === 401) {
        throw new Error(
          "Your session has expired. Please sign in again to view your dashboard.",
        );
      }

      if (res.status === 403) {
        throw new Error(
          json.error ||
            "You do not have permission to view this dashboard.",
        );
      }

      if (!res.ok) {
        throw new Error(
          json.error || "Failed to load dashboard data",
        );
      }

      if (json.role && json.role !== "donor") {
        throw new Error(
          "The dashboard data does not match your account role. Please sign in again.",
        );
      }

      setData(json as DashboardStatsResponse);
      setTotalDonors(donorCount);
      setLastUpdated(new Date());
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      if (
        err instanceof DOMException &&
        err.name === "AbortError"
      ) {
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load dashboard data",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  // Auto Refresh
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(false);

    const interval = window.setInterval(() => {
      load(true);
    }, REFRESH_INTERVAL_MS);

    const handleFocus = () => {
      load(true);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        load(true);
      }
    };

    window.addEventListener("focus", handleFocus);

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    return () => {
      window.clearInterval(interval);

      window.removeEventListener("focus", handleFocus);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );

      requestIdRef.current += 1;
      abortRef.current?.abort();
    };
  }, [load]);

  // Loading
  if (loading && !data) {
    return <DonorDashboardSkeleton />;
  }

  // Error
  if (!data) {
    return (
      <Card className="border-gray-200/80 shadow-sm">
        <CardContent className="p-6">
          <EmptyState
            icon={<AlertTriangle className="h-7 w-7" />}
            title="Could not load dashboard"
            description={
              error || "Failed to load dashboard data."
            }
            action={
              <Button
                onClick={() => load(false)}
                className="bg-red-600 hover:bg-red-700"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            }
          />
        </CardContent>
      </Card>
    );
  }

  const { stats } = data;

  // Latest Three Requests
  const recentRequests = (
    data.recentRequests ?? []
  ).slice(0, 3);

  const displayName = donorName?.trim() || "Donor";

  // Static Overview Cards
  const overviewCards = [
    {
      title: "Community Donor",
      value: `${totalDonors} Donors`,
      description: "Total registered donors",
      icon: Users,
      iconClassName:
        "bg-blue-50 text-blue-600 ring-blue-100",
    },
    {
      title: "My Fund",
      value: formatCurrency(
        Number(stats.totalFunding) || 0,
      ),
      description: `${stats.totalContributions ?? 0} contribution${
        (stats.totalContributions ?? 0) === 1 ? "" : "s"
      } made by you`,
      icon: HandCoins,
      iconClassName:
        "bg-emerald-50 text-emerald-600 ring-emerald-100",
    },
    {
      title: "Donor Request",
      value: stats.totalRequests ?? 0,
      description: "Total donation requests",
      icon: Droplet,
      iconClassName:
        "bg-red-50 text-red-600 ring-red-100",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Welcome Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-600">
            Donor Dashboard
          </p>

          <h2 className="mt-1 text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
            Welcome back, {displayName} 👋
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Welcome to your dashboard. Together, we can make
            a difference and save lives.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-gray-400">
              Updated {formatUpdatedAt(lastUpdated)}
            </span>
          )}

          <Link
            href="/dashboard/funding"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700"
          >
            <HandCoins className="h-4 w-4" />
            Give Fund
          </Link>

          <Button
            variant="outline"
            onClick={() => load(true)}
            disabled={loading || refreshing}
            className="h-9 px-4"
          >
            <RefreshCw
              className={cn(
                "mr-2 h-4 w-4",
                refreshing && "animate-spin",
              )}
            />

            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => load(true)}
            disabled={refreshing}
            className="border-red-200 bg-white text-red-700 hover:bg-red-100"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Static Overview Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {overviewCards.map((card) => (
          <OverviewCard
            key={card.title}
            title={card.title}
            value={card.value}
            description={card.description}
            icon={card.icon}
            iconClassName={card.iconClassName}
          />
        ))}
      </div>


      {/* Recent Donation Requests */}
      <Card className="border-gray-200/80 shadow-sm">
        <CardHeader className="flex flex-col gap-3 border-b border-gray-100 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-gray-900">
              Recent Donation Requests
            </CardTitle>

            <p className="mt-1 text-sm text-gray-500">
              Your latest three blood donation requests.
            </p>
          </div>

          <Link
            href="/dashboard/donor/my-donation-requests"
            className="inline-flex h-9 w-fit items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-900"
          >
            View All Requests
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>

        <CardContent className="space-y-3 p-3 sm:p-4">
          {recentRequests.length === 0 ? (
            <EmptyState
              icon={<Inbox className="h-7 w-7" />}
              title="No donation requests yet"
              description="Create a donation request when you need blood for yourself or someone else."
              action={
                <Link
                  href="/dashboard/donor/create-donation-request"
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700"
                >
                  <PlusCircle className="h-4 w-4" />
                  Create Donation Request
                </Link>
              }
            />
          ) : (
            recentRequests.map((request) => (
              <RequestCard
                key={request._id}
                request={request}
              />
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}