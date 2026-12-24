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

      <div className="rounded-2xl border border-border/90 bg-card p-4 shadow-sm">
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
    <Card className="border-border/90 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_16px_36px_-30px_rgba(127,29,29,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md dark:hover:border-red-900">
      <CardContent className="flex items-center gap-3.5 px-4 py-4">
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset",
            iconClassName,
          )}
        >
          <Icon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            {title}
          </p>

          <h3 className="mt-0.5 truncate text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
            {value}
          </h3>

          <p className="truncate text-[11px] text-muted-foreground">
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
    <div className="rounded-2xl border border-border/80 bg-card px-3.5 py-3.5 transition-all duration-200 hover:border-red-200 hover:bg-red-50/20 hover:shadow-sm sm:px-4 dark:hover:border-red-900 dark:hover:bg-red-950/10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Recipient */}
        <div className="flex min-w-0 items-center gap-3 sm:w-[25%]">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-sm font-extrabold text-[#B91C1C] ring-1 ring-red-200/70 ring-inset dark:bg-red-950/45 dark:text-red-300 dark:ring-red-900/60">
            {request.bloodGroup || "—"}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-zinc-900 dark:text-white">
              {request.recipientName || "Recipient"}
            </p>

            <p className="truncate text-xs text-muted-foreground">
              {request.hospitalName || "Hospital not provided"}
            </p>
          </div>
        </div>

        {/* Location */}
        <div className="flex min-w-0 items-center gap-2 text-xs text-zinc-600 sm:w-[23%] dark:text-zinc-300">
          <MapPin className="h-4 w-4 shrink-0 text-[#DC2626] dark:text-red-300" />

          <span className="truncate">
            {location || "Location not provided"}
          </span>
        </div>

        {/* Date & Time */}
        <div className="flex items-center gap-2 text-xs text-zinc-600 sm:w-[20%] dark:text-zinc-300">
          <CalendarDays className="h-4 w-4 shrink-0 text-zinc-400" />

          <div className="min-w-0">
            <p>{formatDate(request.donationDate)}</p>

            {request.donationTime && (
              <p className="mt-0.5 flex items-center gap-1 text-muted-foreground">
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
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-muted/40 px-3 text-xs font-semibold text-zinc-700 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-200 dark:hover:bg-red-950/25"
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </Link>
        </div>
      </div>

      {/* Donor Information */}
      {request.status === "inprogress" && request.donorName && (
        <div className="mt-2 border-t border-border/80 pt-2 text-xs text-blue-600 dark:text-blue-300">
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
      <Card className="border-border/90 shadow-sm">
        <CardContent className="p-6">
          <EmptyState
            icon={<AlertTriangle className="h-6 w-6" />}
            title="Could not load dashboard"
            description={
              error || "Failed to load dashboard data."
            }
            action={
              <Button
                onClick={() => load(false)}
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
        "bg-blue-50 text-blue-600 ring-blue-200/70 dark:bg-blue-950/30 dark:text-blue-300 dark:ring-blue-900/50",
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
        "bg-emerald-50 text-[#16A34A] ring-emerald-200/70 dark:bg-emerald-950/30 dark:text-emerald-300 dark:ring-emerald-900/50",
    },
    {
      title: "Donor Request",
      value: stats.totalRequests ?? 0,
      description: "Total donation requests",
      icon: Droplet,
      iconClassName:
        "bg-[#FEE2E2] text-[#DC2626] ring-red-200/70 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Welcome Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#DC2626]">
            Donor Dashboard
          </p>

          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-zinc-900 sm:text-2xl dark:text-white">
            Welcome back, {displayName} 👋
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Welcome to your dashboard. Together, we can make
            a difference and save lives.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-muted-foreground">
              Updated {formatUpdatedAt(lastUpdated)}
            </span>
          )}

          <Link
            href="/dashboard/funding"
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-4 text-xs font-bold text-white shadow-md shadow-red-600/15 transition hover:opacity-95"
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
        <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between dark:border-red-900/60 dark:bg-red-950/25 dark:text-red-300">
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
      <Card className="border-border/90 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
        <CardHeader className="flex flex-col gap-3 border-b border-border/80 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              Recent Donation Requests
            </CardTitle>

            <p className="mt-1 text-sm text-muted-foreground">
              Your latest three blood donation requests.
            </p>
          </div>

          <Link
            href="/dashboard/donor/my-donation-requests"
            className="inline-flex h-9 w-fit items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 text-xs font-bold text-zinc-700 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-200 dark:hover:bg-red-950/25"
          >
            View All Requests
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>

        <CardContent className="space-y-3 p-3 sm:p-4">
          {recentRequests.length === 0 ? (
            <EmptyState
              icon={<Inbox className="h-6 w-6" />}
              title="No donation requests yet"
              description="Create a donation request when you need blood for yourself or someone else."
              action={
                <Link
                  href="/dashboard/donor/create-donation-request"
                  className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-4 text-xs font-bold text-white shadow-md shadow-red-600/15 transition hover:opacity-95"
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