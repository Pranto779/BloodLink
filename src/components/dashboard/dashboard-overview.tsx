"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Droplet,
  HandCoins,
  HeartHandshake,
  Inbox,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  XCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { cn } from "@/lib/utils";
import type {
  DashboardActivityType,
  DashboardRecentRequest,
  DashboardRole,
  DashboardStatsResponse,
} from "@/lib/types";

const REFRESH_INTERVAL_MS = 30_000;

const ACTIVITY_META: Record<
  DashboardActivityType,
  { icon: LucideIcon; className: string }
> = {
  request_created: {
    icon: Droplet,
    className: "bg-red-50 text-red-600 ring-red-100",
  },
  request_status: {
    icon: Activity,
    className: "bg-blue-50 text-blue-600 ring-blue-100",
  },
  user_joined: {
    icon: UserPlus,
    className: "bg-purple-50 text-purple-600 ring-purple-100",
  },
  funding_received: {
    icon: HandCoins,
    className: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  },
};

const ROLE_COPY: Record<
  DashboardRole,
  {
    eyebrow: string;
    heading: string;
    description: string;
    requestsTitle: string;
    requestsSubtitle: string;
    requestsEmptyTitle: string;
    requestsEmptyDescription: string;
    activitiesEmptyDescription: string;
    allRequestsHref: string;
  }
> = {
  donor: {
    eyebrow: "Donor Dashboard",
    heading: "Your donation overview",
    description: "A live view of your donation requests and recent activity.",
    requestsTitle: "Recent Donation Requests",
    requestsSubtitle: "Your latest blood donation requests.",
    requestsEmptyTitle: "No donation requests yet",
    requestsEmptyDescription:
      "Create a donation request when you need blood for yourself or someone else.",
    activitiesEmptyDescription:
      "Your donation request activity will appear here once you create a request.",
    allRequestsHref: "/dashboard/donor/my-donation-requests",
  },
  admin: {
    eyebrow: "Admin Dashboard",
    heading: "Platform overview",
    description:
      "A live view of users, donation requests, funding, and recent activity.",
    requestsTitle: "Recent Donation Requests",
    requestsSubtitle: "The latest blood donation requests across BloodLink.",
    requestsEmptyTitle: "No donation requests yet",
    requestsEmptyDescription:
      "Donation requests created by donors will appear here automatically.",
    activitiesEmptyDescription:
      "New donation requests and user registrations will appear here as they happen.",
    allRequestsHref: "/dashboard/admin/all-blood-donation-requests",
  },
  volunteer: {
    eyebrow: "Volunteer Dashboard",
    heading: "Donation request overview",
    description: "A live view of blood donation requests and recent activity.",
    requestsTitle: "Recent Donation Requests",
    requestsSubtitle: "The latest blood donation requests across BloodLink.",
    requestsEmptyTitle: "No donation requests yet",
    requestsEmptyDescription:
      "Donation requests created by donors will appear here automatically.",
    activitiesEmptyDescription:
      "Blood donation request activity will appear here as it happens.",
    allRequestsHref: "/dashboard/volunteer/all-blood-donation-requests",
  },
};

interface StatDefinition {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description: string;
  iconClassName?: string;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
}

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

function formatRelativeTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const diffMs = Date.now() - date.getTime();
  if (diffMs <= 0) return "Just now";

  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return formatDate(value);
}

function formatUpdatedAt(value: Date) {
  return value.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function buildStatCards(
  data: DashboardStatsResponse,
  role: DashboardRole,
): StatDefinition[] {
  const { stats } = data;

  const requestStatusCards: StatDefinition[] = [
    {
      title: "Pending",
      value: stats.pending,
      icon: Clock,
      description: "Awaiting volunteer review",
      iconClassName: "bg-amber-50 text-amber-600 ring-amber-100",
    },
    {
      title: "In Progress",
      value: stats.inprogress,
      icon: Activity,
      description: "Currently being fulfilled",
      iconClassName: "bg-blue-50 text-blue-600 ring-blue-100",
    },
    {
      title: "Completed",
      value: stats.done,
      icon: CheckCircle2,
      description: "Successfully fulfilled",
      iconClassName: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    },
    {
      title: "Canceled",
      value: stats.canceled,
      icon: XCircle,
      description: "Closed without completion",
      iconClassName: "bg-rose-50 text-rose-600 ring-rose-100",
    },
  ];

  if (role === "admin") {
    return [
      {
        title: "Total Users",
        value: stats.totalUsers ?? 0,
        icon: Users,
        description: "Registered BloodLink accounts",
        iconClassName: "bg-purple-50 text-purple-600 ring-purple-100",
      },
      {
        title: "Active Users",
        value: stats.activeUsers ?? 0,
        icon: UserCheck,
        description: "Accounts currently active",
        iconClassName: "bg-emerald-50 text-emerald-600 ring-emerald-100",
      },
      {
        title: "Blocked Users",
        value: stats.blockedUsers ?? 0,
        icon: UserX,
        description: "Accounts blocked by admin",
        iconClassName: "bg-rose-50 text-rose-600 ring-rose-100",
      },
      {
        title: "Total Donors",
        value: stats.totalDonors ?? 0,
        icon: Droplet,
        description: "Donor accounts registered",
      },
      {
        title: "Total Volunteers",
        value: stats.totalVolunteers ?? 0,
        icon: UserPlus,
        description: "Volunteer accounts registered",
        iconClassName: "bg-blue-50 text-blue-600 ring-blue-100",
      },
      {
        title: "Total Admins",
        value: stats.totalAdmins ?? 0,
        icon: ShieldCheck,
        description: "Administrator accounts",
        iconClassName: "bg-purple-50 text-purple-600 ring-purple-100",
      },
      {
        title: "Total Requests",
        value: stats.totalRequests,
        icon: ClipboardList,
        description: "All blood donation requests",
      },
      {
        title: "Total Funding",
        value: formatCurrency(Number(stats.totalFunding) || 0),
        icon: HandCoins,
        description: "Contributions received",
        iconClassName: "bg-emerald-50 text-emerald-600 ring-emerald-100",
      },
      {
        title: "Total Contributions",
        value: stats.totalContributions ?? 0,
        icon: HeartHandshake,
        description: "Number of funding records",
        iconClassName: "bg-emerald-50 text-emerald-600 ring-emerald-100",
      },
      ...requestStatusCards,
    ];
  }

  if (role === "volunteer") {
    return [
      {
        title: "Total Requests",
        value: stats.totalRequests,
        icon: ClipboardList,
        description: "All blood donation requests",
      },
      ...requestStatusCards,
    ];
  }

  return [
    {
      title: "My Requests",
      value: stats.totalRequests,
      icon: ClipboardList,
      description: "Requests you have created",
    },
    ...requestStatusCards,
    {
      title: "Contribution Amount",
      value: formatCurrency(Number(stats.totalFunding) || 0),
      icon: HandCoins,
      description: "Your total funding contributions",
      iconClassName: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    },
    {
      title: "My Contributions",
      value: stats.totalContributions ?? 0,
      icon: HeartHandshake,
      description: "Funding records you submitted",
      iconClassName: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    },
  ];
}

function DashboardOverviewSkeleton({ role }: { role: DashboardRole }) {
  const statCount = role === "admin" ? 13 : role === "donor" ? 7 : 5;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: statCount }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Skeleton className="h-12 w-12 rounded-xl" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3.5 w-64 max-w-full" />
            </div>
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 space-y-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-3.5 w-48 max-w-full" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function RequestRow({
  request,
  role,
}: {
  request: DashboardRecentRequest;
  role: DashboardRole;
}) {
  const location = [
    request.recipientUpazila,
    request.recipientDistrict,
  ]
    .filter(Boolean)
    .join(", ");
  const metaParts = [
    location || "Location not provided",
    role !== "donor" && request.requesterName
      ? `Requested by ${request.requesterName}`
      : role === "donor" && request.donorName
        ? `Donor: ${request.donorName}`
        : "",
  ].filter(Boolean);

  return (
    <li className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-sm font-bold text-red-700 ring-1 ring-inset ring-red-100">
          {request.bloodGroup || "—"}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900">
            {request.recipientName || "Recipient"}
          </p>
          <p className="mt-0.5 truncate text-xs text-gray-500">
            {metaParts.join(" • ")}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
          <CalendarDays className="h-3.5 w-3.5 text-gray-400" />
          {formatDate(request.donationDate)}
          {request.donationTime ? ` • ${request.donationTime}` : ""}
        </span>
        <StatusBadge status={request.status} />
      </div>
    </li>
  );
}

export function DashboardOverview({ role }: { role: DashboardRole }) {
  const [data, setData] = useState<DashboardStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const load = useCallback(
    async (background = false) => {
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
        const res = await fetch("/api/dashboard/stats", {
          cache: "no-store",
          credentials: "same-origin",
          signal: controller.signal,
        });
        const json = await res.json().catch(() => ({}));

        if (requestId !== requestIdRef.current) return;

        if (res.status === 401) {
          throw new Error(
            "Your session has expired. Please sign in again to view your dashboard.",
          );
        }
        if (res.status === 403) {
          throw new Error(
            json.error || "You do not have permission to view this dashboard.",
          );
        }
        if (!res.ok) {
          throw new Error(json.error || "Failed to load dashboard data");
        }
        if (json.role && json.role !== role) {
          throw new Error(
            "The dashboard data does not match your account role. Please sign in again.",
          );
        }

        setData(json as DashboardStatsResponse);
        setLastUpdated(new Date());
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard data",
        );
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [role],
  );

  useEffect(() => {
    // Initial data fetch for this dashboard view.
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
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      requestIdRef.current += 1;
      abortRef.current?.abort();
    };
  }, [load]);

  const copy = ROLE_COPY[role];

  if (loading && !data) {
    return <DashboardOverviewSkeleton role={role} />;
  }

  if (!data) {
    return (
      <Card className="border-gray-200/80 shadow-sm">
        <CardContent className="p-6">
          <EmptyState
            icon={<AlertTriangle className="h-7 w-7" />}
            title="Could not load dashboard"
            description={error || "Failed to load dashboard data."}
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

  const statCards = buildStatCards(data, role);
  const recentRequests = data.recentRequests ?? [];
  const recentActivities = data.activities ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-600">
            {copy.eyebrow}
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-gray-900">
            {copy.heading}
          </h2>
          <p className="mt-1 text-sm text-gray-500">{copy.description}</p>
        </div>

        <div className="flex items-center gap-3">
          {lastUpdated ? (
            <span className="text-xs text-gray-400">
              Updated {formatUpdatedAt(lastUpdated)}
            </span>
          ) : null}
          <Button
            variant="outline"
            onClick={() => load(true)}
            disabled={loading || refreshing}
            className="h-9 px-4"
          >
            <RefreshCw
              className={cn(
                "mr-2 h-4 w-4",
                refreshing ? "animate-spin" : "",
              )}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </div>

      {error ? (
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
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {statCards.map((card) => (
          <StatCard
            key={card.title}
            title={card.title}
            value={card.value}
            icon={card.icon}
            description={card.description}
            iconClassName={card.iconClassName}
          />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="border-gray-200/80 shadow-sm xl:col-span-2">
          <CardHeader className="flex flex-col gap-3 border-b border-gray-100 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base font-semibold text-gray-900">
                {copy.requestsTitle}
              </CardTitle>
              <p className="mt-1 text-sm text-gray-500">
                {copy.requestsSubtitle}
              </p>
            </div>
            <Link
              href={copy.allRequestsHref}
              className="inline-flex h-9 w-fit items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-900"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {recentRequests.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<Inbox className="h-7 w-7" />}
                  title={copy.requestsEmptyTitle}
                  description={copy.requestsEmptyDescription}
                  action={
                    role === "donor" ? (
                      <Link
                        href="/dashboard/donor/create-donation-request"
                        className="inline-flex h-9 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700"
                      >
                        <PlusCircle className="h-4 w-4" />
                        Create Donation Request
                      </Link>
                    ) : undefined
                  }
                />
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {recentRequests.map((request) => (
                  <RequestRow
                    key={request._id}
                    request={request}
                    role={role}
                  />
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="border-gray-200/80 shadow-sm">
          <CardHeader className="border-b border-gray-100">
            <CardTitle className="text-base font-semibold text-gray-900">
              Recent Activity
            </CardTitle>
            <p className="mt-1 text-sm text-gray-500">
              Latest updates from BloodLink.
            </p>
          </CardHeader>
          <CardContent className="p-0">
            {recentActivities.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<Activity className="h-7 w-7" />}
                  title="No recent activity"
                  description={copy.activitiesEmptyDescription}
                />
              </div>
            ) : (
              <ol className="divide-y divide-gray-100">
                {recentActivities.map((activity) => {
                  const activityMeta = ACTIVITY_META[activity.type];
                  const ActivityIcon = activityMeta.icon;
                  return (
                    <li
                      key={activity.id}
                      className="flex gap-3 px-5 py-4"
                    >
                      <div
                        className={cn(
                          "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset",
                          activityMeta.className,
                        )}
                      >
                        <ActivityIcon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-gray-900">
                            {activity.title}
                          </p>
                          <span className="whitespace-nowrap text-xs text-gray-400">
                            {formatRelativeTime(activity.timestamp)}
                          </span>
                        </div>
                        {activity.description ? (
                          <p className="mt-0.5 break-words text-xs text-gray-500">
                            {activity.description}
                          </p>
                        ) : null}
                        {activity.status ? (
                          <div className="mt-2">
                            <StatusBadge status={activity.status} />
                          </div>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
