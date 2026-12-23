"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  ClipboardList,
  Droplet,
  Eye,
  X,
  Clock,
  Hospital,
  Mail,
  MessageSquare,
  HandCoins,
  Inbox,
  MapPin,
  RefreshCw,
  Users,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { cn } from "@/lib/utils";
import { getDashboardStats } from "@/services/dashboard.service";

import type {
  DashboardActivityType,
  DashboardRecentRequest,
  DashboardStatsResponse,
} from "@/lib/types";

const REFRESH_INTERVAL_MS = 30_000;
const ALL_REQUESTS_HREF = "/dashboard/volunteer/all-blood-donation-requests";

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
    icon: Users,
    className: "bg-purple-50 text-purple-600 ring-purple-100",
  },
  funding_received: {
    icon: HandCoins,
    className: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  },
};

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

// Dashboard Loading Skeleton
function VolunteerDashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-6 w-60" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>

        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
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

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3.5 w-64 max-w-full" />
          </div>

          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>

        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

// Recent Donation Request Card
function RequestCard({
  request,
  onView,
}: {
  request: DashboardRecentRequest;
  onView: (request: DashboardRecentRequest) => void;
}) {
  const location = [request.recipientUpazila, request.recipientDistrict]
    .filter(Boolean)
    .join(", ");

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-white px-3 py-3 shadow-sm transition hover:border-red-100 hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex min-w-0 items-center gap-3 sm:w-[30%]">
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

      <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 text-xs text-gray-600 sm:grid-cols-3 sm:gap-3">
        <p className="flex min-w-0 items-center gap-1.5">
          <Users className="h-3.5 w-3.5 shrink-0 text-gray-400" />

          <span className="truncate">
            {request.requesterName || "Unknown requester"}
          </span>
        </p>

        <p className="flex min-w-0 items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-red-500" />

          <span className="truncate">
            {location || "Location not provided"}
          </span>
        </p>

        <p className="flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-gray-400" />

          <span className="truncate">
            {formatDate(request.donationDate)}
            {request.donationTime ? ` • ${request.donationTime}` : ""}
          </span>
        </p>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-gray-100 pt-2 sm:border-0 sm:pt-0">
        <StatusBadge status={request.status} />

        <button
          type="button"
          onClick={() => onView(request)}
          aria-label={`View ${request.recipientName || "donation"} request details`}
          title="View request details"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
        >
          <Eye className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}

// Volunteer Dashboard
export function VolunteerDashboard({
  volunteerName,
}: {
  volunteerName: string;
}) {
  const [data, setData] = useState<DashboardStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const [selectedRequest, setSelectedRequest] =
    useState<DashboardRecentRequest | null>(null);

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
      const res = await getDashboardStats(controller.signal);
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

      if (json.role && json.role !== "volunteer") {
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

  // Loading State
  if (loading && !data) {
    return <VolunteerDashboardSkeleton />;
  }

  // Error State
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

  const { stats } = data;

  const recentRequests = (data.recentRequests ?? []).slice(0, 3);
  const recentActivities = data.activities ?? [];

  const displayName = volunteerName?.trim() || "Volunteer";

  // Dashboard Stat Cards
  const statCards: {
    title: string;
    value: string | number;
    icon: LucideIcon;
    description: string;
    iconClassName?: string;
  }[] = [
    {
      title: "Total Requests",
      value: stats.totalRequests,
      icon: ClipboardList,
      description: "All blood donation requests",
    },
    {
      title: "Total Donors",
      value: stats.totalDonors ?? 0,
      icon: Users,
      description: "Donor accounts registered",
      iconClassName: "bg-purple-50 text-purple-600 ring-purple-100",
    },
    {
      title: "Total Funding",
      value: formatCurrency(Number(stats.totalFunding) || 0),
      icon: HandCoins,
      description: "Contributions received",
      iconClassName: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-600">
            Volunteer Dashboard
          </p>

          <h2 className="mt-1 text-xl font-bold tracking-tight text-gray-900">
            Welcome back, {displayName}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            A live view of blood donation requests and recent activity.
          </p>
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

      {/* Error Message */}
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

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

      {/* Recent Requests + Recent Activity */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
        {/* Recent Donation Requests */}
        <Card className="h-full border-gray-200/80 shadow-sm lg:col-span-2">
          <CardHeader className="flex flex-col gap-3 border-b border-gray-100 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base font-semibold text-gray-900">
                Recent Donation Requests
              </CardTitle>

              <p className="mt-1 text-sm text-gray-500">
                The latest blood donation requests across BloodLink.
              </p>
            </div>

            <Link
              href={ALL_REQUESTS_HREF}
              className="inline-flex h-9 w-fit items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-900"
            >
              Manage all requests
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardHeader>

          <CardContent className="p-0">
            {recentRequests.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<Inbox className="h-7 w-7" />}
                  title="No donation requests yet"
                  description="Donation requests created by donors will appear here automatically."
                />
              </div>
            ) : (
              <ul className="space-y-2.5 p-3 sm:p-4">
                {recentRequests.map((request) => (
                  <RequestCard
                    key={request._id}
                    request={request}
                    onView={setSelectedRequest}
                  />
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="flex h-full flex-col border-gray-200/80 shadow-sm lg:col-span-1">
          <CardHeader className="border-b border-gray-100 px-4 py-4">
            <CardTitle className="text-base font-semibold text-gray-900">
              Recent Activity
            </CardTitle>

            <p className="mt-1 text-sm text-gray-500">
              Latest activity across BloodLink.
            </p>
          </CardHeader>

          <CardContent className="min-h-0 flex-1 p-0">
            {recentActivities.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={<Activity className="h-7 w-7" />}
                  title="No recent activity"
                  description="Blood donation request activity will appear here as it happens."
                />
              </div>
            ) : (
              <div className="relative">
                {/* Activity Scroll Area */}
              <ol
  aria-label="Recent activity list"
  className="
    h-[330px]
    overflow-y-scroll
    overscroll-contain
    divide-y
    divide-gray-100
    [scrollbar-width:thin]
    [scrollbar-color:#9ca3af_#f3f4f6]
    [&::-webkit-scrollbar]:w-2
    [&::-webkit-scrollbar-track]:bg-gray-100
    [&::-webkit-scrollbar-thumb]:rounded-full
    [&::-webkit-scrollbar-thumb]:bg-gray-400
    [&::-webkit-scrollbar-thumb:hover]:bg-gray-600
  "
>
  {recentActivities.map((activity) => {
    const activityMeta = ACTIVITY_META[activity.type];
    const ActivityIcon = activityMeta.icon;

    return (
      <li
        key={activity.id}
        className="flex h-[110px] shrink-0 gap-2.5 overflow-hidden px-4 py-3"
      >
        <div
          className={cn(
            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset",
            activityMeta.className,
          )}
        >
          <ActivityIcon className="h-3.5 w-3.5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-1.5">
            <p className="text-sm font-semibold text-gray-900">
              {activity.title}
            </p>

            <span className="whitespace-nowrap text-[11px] text-gray-400">
              {formatRelativeTime(activity.timestamp)}
            </span>
          </div>

          {activity.description && (
            <p className="mt-1 break-words text-xs leading-5 text-gray-500">
              {activity.description}
            </p>
          )}

          {activity.status && (
            <div className="mt-2">
              <StatusBadge status={activity.status} />
            </div>
          )}
        </div>
      </li>
    );
  })}
</ol>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Donation Request Details Modal */}
      {selectedRequest ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedRequest(null);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setSelectedRequest(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-red-600">
                  BloodLink Request Details
                </p>

                <h3
                  id="request-modal-title"
                  className="mt-1 text-lg font-bold text-gray-900"
                >
                  Donation Request
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                aria-label="Close details modal"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Content */}
            {(() => {
              const details = selectedRequest as DashboardRecentRequest & {
                requesterEmail?: string;
                donorEmail?: string;
                fullAddress?: string;
                requestMessage?: string;
              };

              const fullLocation = [
                details.recipientUpazila,
                details.recipientDistrict,
              ]
                .filter(Boolean)
                .join(", ");

              return (
                <div className="space-y-5 p-5 sm:p-6">
                  {/* Blood Group and Status */}
                  <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50/70 p-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-100 text-lg font-bold text-red-700">
                      {details.bloodGroup || "—"}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-base font-bold text-gray-900">
                        {details.recipientName || "Recipient"}
                      </h4>

                      <p className="text-xs text-gray-500">
                        Blood donation request
                      </p>
                    </div>

                    <StatusBadge status={details.status} />
                  </div>

                  {/* Request Information */}
                  <div>
                    <h4 className="mb-3 text-sm font-semibold text-gray-900">
                      Request Information
                    </h4>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <DetailItem
                        icon={Hospital}
                        label="Hospital"
                        value={details.hospitalName}
                      />

                      <DetailItem
                        icon={MapPin}
                        label="Recipient Location"
                        value={fullLocation}
                      />

                      <DetailItem
                        icon={MapPin}
                        label="Full Address"
                        value={details.fullAddress}
                      />

                      <DetailItem
                        icon={CalendarDays}
                        label="Donation Date"
                        value={formatDate(details.donationDate)}
                      />

                      <DetailItem
                        icon={Clock}
                        label="Donation Time"
                        value={details.donationTime}
                      />

                      <DetailItem
                        icon={Users}
                        label="Requester"
                        value={details.requesterName}
                      />

                      <DetailItem
                        icon={Mail}
                        label="Requester Email"
                        value={details.requesterEmail}
                      />

                      {details.status === "inprogress" ? (
                        <>
                          <DetailItem
                            icon={Users}
                            label="Donor Name"
                            value={details.donorName}
                          />

                          <DetailItem
                            icon={Mail}
                            label="Donor Email"
                            value={details.donorEmail}
                          />
                        </>
                      ) : null}
                    </div>
                  </div>

                  {/* Request Message */}
                  {details.requestMessage ? (
                    <div className="rounded-xl border border-gray-200 p-4">
                      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
                        <MessageSquare className="h-4 w-4 text-gray-500" />
                        Request Message
                      </p>

                      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">
                        {details.requestMessage}
                      </p>
                    </div>
                  ) : null}

                  {/* Modal Footer */}
                  <div className="flex justify-end border-t border-gray-100 pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setSelectedRequest(null)}
                    >
                      Close
                    </Button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      ) : null}
    </div>
  );
}

// Modal Detail Item
function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2.5 rounded-lg border border-gray-100 bg-gray-50/70 p-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />

      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-medium text-gray-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}