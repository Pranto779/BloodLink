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

type StatTone = "red" | "amber" | "blue" | "emerald" | "zinc";

interface StatDefinition {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description: string;
  tone: StatTone;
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
      tone: "amber",
    },
    {
      title: "In Progress",
      value: stats.inprogress,
      icon: Activity,
      description: "Currently being fulfilled",
      tone: "blue",
    },
    {
      title: "Completed",
      value: stats.done,
      icon: CheckCircle2,
      description: "Successfully fulfilled",
      tone: "emerald",
    },
    {
      title: "Canceled",
      value: stats.canceled,
      icon: X,
      description: "Closed without completion",
      tone: "zinc",
    },
  ];

  if (role === "admin") {
    return [
      {
        title: "Total Users",
        value: stats.totalUsers ?? 0,
        icon: Users,
        description: "All registered users",
        tone: "red",
      },
      {
        title: "Active Users",
        value: stats.activeUsers ?? 0,
        icon: UserCheck,
        description: "Currently active accounts",
        tone: "emerald",
      },
      {
        title: "Blocked Users",
        value: stats.blockedUsers ?? 0,
        icon: UserX,
        description: "Blocked user accounts",
        tone: "zinc",
      },
      {
        title: "Total Requests",
        value: stats.totalRequests ?? 0,
        icon: ClipboardList,
        description: "All blood donation requests",
        tone: "red",
      },
      {
        title: "Total Fund",
        value: formatCurrency(Number(stats.totalFunding) || 0),
        icon: HandCoins,
        description: "All user funding received",
        tone: "emerald",
      },
      {
        title: "Total Contributions",
        value: stats.totalContributions ?? 0,
        icon: HeartHandshake,
        description: "Completed funding records",
        tone: "red",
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
        tone: "red",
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
      tone: "red",
    },
    ...requestStatusCards,
    {
      title: "Contribution Amount",
      value: formatCurrency(Number(stats.totalFunding) || 0),
      icon: HandCoins,
      description: "Your total funding contributions",
      tone: "emerald",
    },
    {
      title: "My Contributions",
      value: stats.totalContributions ?? 0,
      icon: HeartHandshake,
      description: "Funding records you submitted",
      tone: "red",
    },
  ];
}

const TONE_STYLES: Record<
  StatTone,
  { icon: string; bar: string }
> = {
  red: {
    icon: "bg-[#FEE2E2] text-[#DC2626] ring-red-200/70 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60",
    bar: "from-[#DC2626] to-[#F87171]",
  },
  amber: {
    icon: "bg-amber-50 text-amber-600 ring-amber-200/70 dark:bg-amber-950/30 dark:text-amber-300 dark:ring-amber-900/50",
    bar: "from-amber-500 to-amber-300",
  },
  blue: {
    icon: "bg-blue-50 text-blue-600 ring-blue-200/70 dark:bg-blue-950/30 dark:text-blue-300 dark:ring-blue-900/50",
    bar: "from-blue-500 to-blue-300",
  },
  emerald: {
    icon: "bg-emerald-50 text-[#16A34A] ring-emerald-200/70 dark:bg-emerald-950/30 dark:text-emerald-300 dark:ring-emerald-900/50",
    bar: "from-[#16A34A] to-emerald-300",
  },
  zinc: {
    icon: "bg-muted text-zinc-600 ring-border dark:text-zinc-300",
    bar: "from-zinc-500 to-zinc-300",
  },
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
    <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-gradient-to-br from-[#27272A] via-[#1F1F23] to-[#43161A] p-5 text-white shadow-lg shadow-zinc-950/10 sm:p-6">
      <div className="brand-grid pointer-events-none absolute inset-0 opacity-15" />
      <div className="pointer-events-none absolute -top-16 -right-10 h-48 w-48 rounded-full bg-red-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-10 -bottom-20 h-44 w-44 rounded-full border-[30px] border-white/[0.04]" />
      <div className="absolute top-0 right-0 h-full w-1 bg-gradient-to-b from-[#DC2626] via-[#B91C1C] to-transparent" />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-red-200 uppercase backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
            BloodLink Dashboard
          </div>

          <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
            {title}
          </h2>

          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-zinc-300 sm:text-sm">
            {description}
          </p>
        </div>

        <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-red-500/15 text-red-200 sm:flex">
          <Icon className="h-7 w-7" />
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------
   Statistic Card
----------------------------------- */

function RoleStatCard({ card }: { card: StatDefinition }) {
  const Icon = card.icon;
  const tone = TONE_STYLES[card.tone];

  return (
    <div className="group relative flex min-h-[132px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-border/90 bg-card p-4 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_16px_36px_-30px_rgba(127,29,29,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:border-red-200 hover:shadow-lg hover:shadow-red-950/[0.06] sm:p-5 dark:hover:border-red-900">
      <div
        className={cn(
          "absolute top-0 left-0 h-0.5 w-full bg-gradient-to-r opacity-0 transition-opacity duration-300 group-hover:opacity-100",
          tone.bar,
        )}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold tracking-wide text-muted-foreground uppercase sm:text-xs">
            {card.title}
          </p>

          <h3 className="mt-2 break-words text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            {card.value}
          </h3>
        </div>

        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1",
            tone.icon,
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <p className="relative mt-3 truncate text-[11px] font-medium text-muted-foreground sm:text-xs">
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: statCount }).map((_, index) => (
          <Skeleton key={index} className="h-[130px] w-full rounded-xl" />
        ))}
      </div>

      <div className="rounded-2xl border border-border/90 bg-card p-5 shadow-sm">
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
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-zinc-950/55 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-modal-title"
        className="my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-zinc-950/25"
      >
        <div className="flex items-center justify-between border-b border-border/80 px-5 py-4">
          <div>
            <h3
              id="request-modal-title"
              className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white"
            >
              Donation Request Details
            </h3>

            <p className="mt-0.5 text-xs text-muted-foreground">
              Request information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-red-50 hover:text-[#DC2626] dark:hover:bg-red-950/30"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50/70 p-4 dark:border-red-900/60 dark:bg-red-950/25">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-base font-extrabold text-[#B91C1C] ring-1 ring-red-200/70 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-900/60">
              {request.bloodGroup || "—"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                {request.recipientName || "Recipient"}
              </p>

              <p className="mt-0.5 text-xs text-muted-foreground">
                Blood Donation Request
              </p>
            </div>

            <StatusBadge status={request.status} />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {details.map((item) => (
              <div
                key={item.label}
                className="min-w-0 rounded-xl border border-border/80 bg-muted/40 p-3"
              >
                <p className="text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
                  {item.label}
                </p>

                <p className="mt-1 break-words text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end border-t border-border/80 bg-muted/30 px-5 py-4">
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
    <li className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card px-3.5 py-3.5 transition-all hover:border-red-200 hover:bg-red-50/30 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-4 dark:hover:border-red-900 dark:hover:bg-red-950/10">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-xs font-extrabold text-[#B91C1C] ring-1 ring-red-200/70 ring-inset sm:h-11 sm:w-11 sm:text-sm dark:bg-red-950/45 dark:text-red-300 dark:ring-red-900/60">
          {request.bloodGroup || "—"}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-zinc-900 dark:text-white">
            {request.recipientName || "Recipient"}
          </p>

          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {metaParts.join(" • ")}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-end sm:gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
          {formatDate(request.donationDate)}
          {request.donationTime ? ` • ${request.donationTime}` : ""}
        </span>

        <StatusBadge status={request.status} />

        <button
          type="button"
          onClick={() => onView(request)}
          title="View request details"
          aria-label="View request details"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:hover:bg-red-950/30"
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
      <Card className="border-border/90 shadow-sm">
        <CardContent className="p-6">
          <EmptyState
            icon={<AlertTriangle className="h-6 w-6" />}
            title="Could not load dashboard"
            description={error || "Failed to load dashboard data."}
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
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#DC2626]">
            {copy.eyebrow}
          </p>

          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-zinc-900 sm:text-2xl dark:text-white">
            {copy.heading}
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            {copy.description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {lastUpdated && (
            <span className="text-xs text-muted-foreground">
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

      {/* Static Cards - Responsive Grid (no horizontal scrollbar) */}

      <div className="grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {statCards.map((card) => (
          <RoleStatCard key={card.title} card={card} />
        ))}
      </div>

      {/* Recent Donation Requests */}

      <Card className="w-full min-w-0 border-border/90 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
        <CardHeader className="flex flex-col gap-3 border-b border-border/80 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              {copy.requestsTitle}
            </CardTitle>

            <p className="mt-1 text-sm text-muted-foreground">
              {copy.requestsSubtitle}
            </p>
          </div>

          <Link
            href={copy.allRequestsHref}
            className="inline-flex h-9 w-fit shrink-0 items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 text-xs font-bold text-zinc-700 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-200 dark:hover:bg-red-950/25"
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
                    className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-4 text-xs font-bold text-white shadow-md shadow-red-600/15 transition hover:opacity-95"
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