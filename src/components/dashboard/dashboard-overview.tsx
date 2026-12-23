"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";

import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  HandCoins,
  HeartHandshake,
  Inbox,
  PlusCircle,
  RefreshCw,
  Users,
  UserCheck,
  UserX,
  X,
  Activity,
  Heart,
  ShieldCheck,
  Droplet,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";
import { cn } from "@/lib/utils";
import { getDashboardStats } from "@/services/dashboard.service";

import type {
  DashboardRecentRequest,
  DashboardRole,
  DashboardStatsResponse,
} from "@/lib/types";

const REFRESH_INTERVAL_MS = 30_000;

/* ----------------------------------
   Role Content
----------------------------------- */

const ROLE_COPY: Record<
  DashboardRole,
  {
    eyebrow: string;
    heading: string;
    description: string;
    welcomeTitle: string;
    welcomeDescription: string;
    requestsTitle: string;
    requestsSubtitle: string;
    requestsEmptyTitle: string;
    requestsEmptyDescription: string;
    allRequestsHref: string;
  }
> = {
  donor: {
    eyebrow: "Donor Dashboard",
    heading: "Your donation overview",
    description: "A live view of your donation requests and dashboard statistics.",
    welcomeTitle: "Welcome Back, Donor!",
    welcomeDescription:
      "Every drop counts. Thank you for being part of our life-saving community.",
    requestsTitle: "Recent Donation Requests",
    requestsSubtitle: "Your latest blood donation requests.",
    requestsEmptyTitle: "No donation requests yet",
    requestsEmptyDescription:
      "Create a donation request when you need blood for yourself or someone else.",
    allRequestsHref: "/dashboard/donor/my-donation-requests",
  },

  admin: {
    eyebrow: "Admin Dashboard",
    heading: "Platform overview",
    description: "A live overview of users, donation requests and funding.",
    welcomeTitle: "Welcome Back, Administrator!",
    welcomeDescription:
      "Manage your platform, monitor donation requests and help save more lives.",
    requestsTitle: "Recent Donation Requests",
    requestsSubtitle: "The latest donation requests across BloodLink.",
    requestsEmptyTitle: "No donation requests yet",
    requestsEmptyDescription:
      "Donation requests created by donors will appear here automatically.",
    allRequestsHref: "/dashboard/admin/all-blood-donation-requests",
  },

  volunteer: {
    eyebrow: "Volunteer Dashboard",
    heading: "Donation request overview",
    description: "A live overview of blood donation requests.",
    welcomeTitle: "Welcome Back, Volunteer!",
    welcomeDescription:
      "Your dedication helps connect blood donors with people in need.",
    requestsTitle: "Recent Donation Requests",
    requestsSubtitle: "The latest donation requests across BloodLink.",
    requestsEmptyTitle: "No donation requests yet",
    requestsEmptyDescription:
      "Donation requests created by donors will appear here automatically.",
    allRequestsHref: "/dashboard/volunteer/all-blood-donation-requests",
  },
};

/* ----------------------------------
   Types
----------------------------------- */

interface StatDefinition {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description: string;
  background: string;
}

/* ----------------------------------
   Helpers
----------------------------------- */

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

function formatUpdatedAt(value: Date) {
  return value.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

/* ----------------------------------
   Statistics Cards Data
----------------------------------- */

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
      background: "#f59e0b",
    },
    {
      title: "In Progress",
      value: stats.inprogress,
      icon: Activity,
      description: "Currently being fulfilled",
      background: "#0284c7",
    },
    {
      title: "Completed",
      value: stats.done,
      icon: CheckCircle2,
      description: "Successfully fulfilled",
      background: "#059669",
    },
    {
      title: "Canceled",
      value: stats.canceled,
      icon: X,
      description: "Closed without completion",
      background: "#475569",
    },
  ];

  if (role === "admin") {
    return [
      {
        title: "Total Users",
        value: stats.totalUsers ?? 0,
        icon: Users,
        description: "All registered users",
        background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
      },
      {
        title: "Active Users",
        value: stats.activeUsers ?? 0,
        icon: UserCheck,
        description: "Currently active accounts",
        background: "linear-gradient(135deg, #10b981 0%, #047857 100%)",
      },
      {
        title: "Blocked Users",
        value: stats.blockedUsers ?? 0,
        icon: UserX,
        description: "Blocked user accounts",
        background: "linear-gradient(135deg, #f43f5e 0%, #be123c 100%)",
      },
      {
        title: "Total Requests",
        value: stats.totalRequests ?? 0,
        icon: ClipboardList,
        description: "All blood donation requests",
        background: "linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)",
      },
      {
        title: "Total Fund",
        value: formatCurrency(Number(stats.totalFunding) || 0),
        icon: HandCoins,
        description: "Total funding received",
        background: "linear-gradient(135deg, #f97316 0%, #d97706 100%)",
      },
    ];
  }

  if (role === "volunteer") {
    return [
      {
        title: "Total Requests",
        value: stats.totalRequests,
        icon: ClipboardList,
        description: "All blood donation requests",
        background: "#2563eb",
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
      background: "#2563eb",
    },
    ...requestStatusCards,
    {
      title: "Contribution Amount",
      value: formatCurrency(Number(stats.totalFunding) || 0),
      icon: HandCoins,
      description: "Your total funding contributions",
      background: "#f97316",
    },
    {
      title: "My Contributions",
      value: stats.totalContributions ?? 0,
      icon: HeartHandshake,
      description: "Funding records you submitted",
      background: "#db2777",
    },
  ];
}

/* ----------------------------------
   Welcome Banner Colors
----------------------------------- */

const ROLE_GRADIENT: Record<DashboardRole, string> = {
  admin: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 55%, #2563eb 100%)",
  donor: "linear-gradient(135deg, #e11d48 0%, #dc2626 55%, #be185d 100%)",
  volunteer: "linear-gradient(135deg, #059669 0%, #0d9488 55%, #0891b2 100%)",
};

/* ----------------------------------
   Welcome Banner
----------------------------------- */

function WelcomeBanner({
  role,
  title,
  description,
}: {
  role: DashboardRole;
  title: string;
  description: string;
}) {
  const Icon =
    role === "admin"
      ? ShieldCheck
      : role === "donor"
        ? Heart
        : Droplet;

  return (
    <div
      className="relative overflow-hidden rounded-2xl p-5 text-white shadow-md sm:p-6"
      style={{ background: ROLE_GRADIENT[role] }}
    >
      <div className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-16 right-24 h-36 w-36 rounded-full bg-white/10" />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-medium text-white/90">
            <span className="h-2 w-2 rounded-full bg-white" />
            BloodLink Dashboard
          </div>

          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            {title}
          </h2>

          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-white/80 sm:text-sm">
            {description}
          </p>
        </div>

        <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 sm:flex">
          <Icon className="h-8 w-8 text-white" />
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------
   Solid Color Statistic Card
----------------------------------- */

function RoleStatCard({ card }: { card: StatDefinition }) {
  const Icon = card.icon;

  return (
    <div
      className={cn(
        "group relative flex h-[130px] w-full flex-col justify-between",
        "overflow-hidden rounded-xl p-4 text-white shadow-sm",
        "transition-all duration-200 hover:-translate-y-1 hover:shadow-lg",
      )}
      style={{ background: card.background }}
    >
      <div className="pointer-events-none absolute -right-5 -top-6 h-20 w-20 rounded-full bg-white/10 transition-transform duration-300 group-hover:scale-125" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-white/90 sm:text-sm">
            {card.title}
          </p>

          <h3 className="mt-2 break-words text-2xl font-bold tracking-tight">
            {card.value}
          </h3>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/20">
          <Icon className="h-5 w-5 text-white" />
        </div>
      </div>

      <p className="relative mt-3 truncate text-[11px] font-medium text-white/85 sm:text-xs">
        {card.description}
      </p>
    </div>
  );
}

/* ----------------------------------
   Loading Skeleton
----------------------------------- */

function DashboardOverviewSkeleton({
  role,
}: {
  role: DashboardRole;
}) {
  const statCount = role === "donor" ? 7 : 5;

  return (
    <div className="min-w-0 space-y-6">
      <Skeleton className="h-32 w-full rounded-2xl" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>

        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>

      <div className="flex w-full gap-4 overflow-x-auto pb-4">
        {Array.from({ length: statCount }).map((_, index) => (
          <Skeleton
            key={index}
            className="h-[130px] w-[220px] min-w-[220px] shrink-0 rounded-xl"
          />
        ))}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-3.5 w-64 max-w-full" />
          </div>

          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>

        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------
   Request Details Modal
----------------------------------- */

function RequestDetailsModal({
  request,
  onClose,
}: {
  request: DashboardRecentRequest;
  onClose: () => void;
}) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const location = [
    request.recipientUpazila,
    request.recipientDistrict,
  ]
    .filter(Boolean)
    .join(", ");

  const details = [
    { label: "Recipient Name", value: request.recipientName || "—" },
    { label: "Blood Group", value: request.bloodGroup || "—" },
    { label: "Location", value: location || "—" },
    { label: "Requested By", value: request.requesterName || "—" },
    { label: "Donor Name", value: request.donorName || "Not assigned" },
    { label: "Donation Date", value: formatDate(request.donationDate) },
    { label: "Donation Time", value: request.donationTime || "—" },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-modal-title"
        className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h3
              id="request-modal-title"
              className="text-lg font-bold text-gray-900"
            >
              Donation Request Details
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Request information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-100 text-lg font-bold text-red-700">
              {request.bloodGroup || "—"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-gray-900">
                {request.recipientName || "Recipient"}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Blood Donation Request
              </p>
            </div>

            <StatusBadge status={request.status} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {details.map((item) => (
              <div
                key={item.label}
                className="min-w-0 rounded-lg border border-gray-100 bg-gray-50 p-3"
              >
                <p className="text-xs font-medium text-gray-500">
                  {item.label}
                </p>

                <p className="mt-1 break-words text-sm font-semibold text-gray-800">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end border-t border-gray-100 px-5 py-4">
          <Button type="button" onClick={onClose} variant="outline" className="h-9">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------
   Recent Request Row
----------------------------------- */

function RequestRow({
  request,
  role,
  onView,
}: {
  request: DashboardRecentRequest;
  role: DashboardRole;
  onView: (request: DashboardRecentRequest) => void;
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
    <li className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-white px-3 py-3 transition hover:border-red-100 hover:bg-red-50/20 sm:flex-row sm:items-center sm:justify-between sm:px-4">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-xs font-bold text-red-700 ring-1 ring-inset ring-red-100 sm:h-11 sm:w-11 sm:text-sm">
          {request.bloodGroup || "—"}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900">
            {request.recipientName || "Recipient"}
          </p>

          <p className="mt-1 truncate text-xs text-gray-500">
            {metaParts.join(" • ")}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-end sm:gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-gray-400" />
          {formatDate(request.donationDate)}
          {request.donationTime ? ` • ${request.donationTime}` : ""}
        </span>

        <StatusBadge status={request.status} />

        <button
          type="button"
          onClick={() => onView(request)}
          title="View request details"
          aria-label="View request details"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          <Eye className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}

/* ----------------------------------
   Main Dashboard Overview
----------------------------------- */

export function DashboardOverview({
  role,
}: {
  role: DashboardRole;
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

  /* Fetch Dashboard Data */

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

        if (json.role && json.role !== role) {
          throw new Error(
            "The dashboard data does not match your account role. Please sign in again.",
          );
        }

        setData(json as DashboardStatsResponse);
        setLastUpdated(new Date());
      } catch (err) {
        if (requestId !== requestIdRef.current) return;

        if (err instanceof DOMException && err.name === "AbortError") {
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
    },
    [role],
  );

  /* Auto Refresh */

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

  const handleCloseModal = useCallback(() => {
    setSelectedRequest(null);
  }, []);

  /* Loading */

  if (loading && !data) {
    return <DashboardOverviewSkeleton role={role} />;
  }

  /* Error */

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
  const recentRequests = (data.recentRequests ?? []).slice(0, 3);

  return (
    <div className="w-full min-w-0 space-y-6">

      {/* Welcome Banner */}

      <WelcomeBanner
        role={role}
        title={copy.welcomeTitle}
        description={copy.welcomeDescription}
      />

      {/* Dashboard Heading */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-600">
            {copy.eyebrow}
          </p>

          <h2 className="mt-1 text-xl font-bold tracking-tight text-gray-900">
            {copy.heading}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {copy.description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-gray-400">
              Updated {formatUpdatedAt(lastUpdated)}
            </span>
          )}

          <Button
            variant="outline"
            onClick={() => load(true)}
            disabled={loading || refreshing}
            className="h-9 px-4"
          >
            <RefreshCw
              className={cn("mr-2 h-4 w-4", refreshing && "animate-spin")}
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

      {/* Static Cards - Horizontal Scroll */}

      <div className="block w-full min-w-0">
        <div
          className="flex w-full flex-nowrap items-stretch gap-4 overflow-x-auto overflow-y-hidden pb-4"
          style={{
            WebkitOverflowScrolling: "touch",
            scrollbarWidth: "thin",
            columnGap: "1rem",
            paddingBottom: "1rem",
          }}
        >
          {statCards.map((card) => (
            <div
              key={card.title}
              className="w-[220px] min-w-[220px] max-w-[220px] flex-none"
            >
              <RoleStatCard card={card} />
            </div>
          ))}
        </div>
      </div>

      {/* Recent Donation Requests */}

      <Card className="w-full min-w-0 border-gray-200/80 shadow-sm">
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
            className="inline-flex h-9 w-fit shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-gray-900"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>

        <CardContent className="p-3 sm:p-4">
          {recentRequests.length === 0 ? (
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
          ) : (
            <ul className="space-y-3">
              {recentRequests.map((request) => (
                <RequestRow
                  key={request._id}
                  request={request}
                  role={role}
                  onView={setSelectedRequest}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Request Details Modal */}

      {selectedRequest && (
        <RequestDetailsModal
          request={selectedRequest}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}