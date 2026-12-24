"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  UserRound,
  HandCoins,
  Users,
  Home,
  LogOut,
  Droplet,
  X,
  ChevronRight,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import type { AppRole } from "@/lib/auth-session";
import { getDashboardStats } from "@/services/dashboard.service";
import { DONATION_REQUESTS_UPDATED_EVENT } from "@/services/donations.service";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
  badge?: "donationRequests";
  activePaths?: string[];
}

function getNavItems(role: AppRole): NavItem[] {
  const base = `/dashboard/${role}`;
  const commonEnd: NavItem[] = [
    { label: "My Profile", href: `${base}/profile`, icon: UserRound },
    { label: "Funding", href: "/dashboard/funding", icon: HandCoins },
  ];

  if (role === "admin") {
    return [
      { label: "Dashboard", href: base, icon: LayoutDashboard, exact: true },
      { label: "All Users", href: `${base}/all-users`, icon: Users },
      {
        label: "All Blood Donation Requests",
        href: "/dashboard/all-blood-donation-request",
        icon: ClipboardList,
        badge: "donationRequests",
        activePaths: [`${base}/all-blood-donation-requests`],
      },
      ...commonEnd,
    ];
  }

  if (role === "volunteer") {
    return [
      { label: "Dashboard", href: base, icon: LayoutDashboard, exact: true },
      {
        label: "All Blood Donation Requests",
        href: "/dashboard/all-blood-donation-request",
        icon: ClipboardList,
        badge: "donationRequests",
        activePaths: [`${base}/all-blood-donation-requests`],
      },
      ...commonEnd,
    ];
  }

  return [
    { label: "Dashboard", href: base, icon: LayoutDashboard, exact: true },
    {
      label: "My Donation Requests",
      href: "/dashboard/my-donation-requests",
      icon: ClipboardList,
      badge: "donationRequests",
      activePaths: [`${base}/my-donation-requests`],
    },
    { label: "Create Donation Request", href: `${base}/create-donation-request`, icon: PlusCircle },
    ...commonEnd,
  ];
}

function DonationRequestBadge({
  count,
  loading,
  error,
}: {
  count: number | null;
  loading: boolean;
  error: boolean;
}) {
  const isLoading = loading && count === null;
  const hasError = error && count === null;
  const label =
    count !== null
      ? `${count.toLocaleString("en-US")} donation request${count === 1 ? "" : "s"}`
      : hasError
        ? "Unable to load donation request count"
        : "Loading donation request count";

  return (
    <span
      role="status"
      aria-live="polite"
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-flex h-6 min-w-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/55 bg-gradient-to-br from-[#EF4444] via-[#DC2626] to-[#991B1B] px-1.5 text-[11px] leading-none font-extrabold tracking-tight text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_4px_10px_-3px_rgba(185,28,28,0.7)] ring-1 ring-red-950/10 transition-all duration-300 dark:border-white/25 dark:ring-black/30",
        isLoading && "animate-pulse",
        hasError && "opacity-75",
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent"
      />
      {isLoading ? (
        <span aria-hidden="true" className="relative h-1.5 w-4 rounded-full bg-white/70" />
      ) : count !== null ? (
        <span
          key={count}
          aria-hidden="true"
          className="relative inline-block animate-in tabular-nums fade-in zoom-in-75 duration-300"
        >
          {count.toLocaleString("en-US")}
        </span>
      ) : (
        <span aria-hidden="true" className="relative">
          —
        </span>
      )}
    </span>
  );
}

function roleLabel(role: AppRole) {
  if (role === "admin") return "Administrator";
  if (role === "volunteer") return "Volunteer";
  return "Donor";
}

export interface DashboardSidebarProps {
  role: AppRole;
  user: {
    name: string;
    email: string;
    image?: string | null;
  };
  open: boolean;
  onClose: () => void;
}

export function DashboardSidebar({ role, user, open, onClose }: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [requestCount, setRequestCount] = useState<number | null>(null);
  const [requestCountLoading, setRequestCountLoading] = useState(true);
  const [requestCountError, setRequestCountError] = useState(false);
  const requestCountRequestIdRef = useRef(0);
  const requestCountAbortRef = useRef<AbortController | null>(null);
  const lastRequestCountFetchRef = useRef(0);
  const navItems = getNavItems(role);

  const loadRequestCount = useCallback(
    async (showLoading = false, force = false) => {
      const now = Date.now();

      if (!showLoading && !force && now - lastRequestCountFetchRef.current < 800) {
        return;
      }

      lastRequestCountFetchRef.current = now;

      const requestId = ++requestCountRequestIdRef.current;
      requestCountAbortRef.current?.abort();
      const controller = new AbortController();
      requestCountAbortRef.current = controller;

      if (showLoading) {
        setRequestCountLoading(true);
        setRequestCountError(false);
      }

      try {
        const response = await getDashboardStats(controller.signal);
        const json = (await response.json().catch(() => ({}))) as {
          role?: AppRole;
          stats?: { totalRequests?: number };
          error?: string;
        };

        if (requestId !== requestCountRequestIdRef.current) return;

        if (!response.ok) {
          throw new Error(json.error || "Failed to load donation request count");
        }

        if (json.role && json.role !== role) {
          throw new Error("Dashboard data does not match the current role");
        }

        const totalRequests = json.stats?.totalRequests;

        if (
          typeof totalRequests !== "number" ||
          !Number.isFinite(totalRequests) ||
          totalRequests < 0
        ) {
          throw new Error("Invalid donation request count");
        }

        setRequestCount(Math.floor(totalRequests));
        setRequestCountError(false);
      } catch (error) {
        if (requestId !== requestCountRequestIdRef.current) return;

        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        setRequestCountError(true);
      } finally {
        if (requestId === requestCountRequestIdRef.current) {
          setRequestCountLoading(false);
        }
      }
    },
    [role],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadRequestCount(true);

    const refreshCount = () => {
      void loadRequestCount(false);
    };

    const handleRequestsUpdated = () => {
      void loadRequestCount(false, true);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshCount();
      }
    };

    window.addEventListener("focus", refreshCount);
    window.addEventListener(DONATION_REQUESTS_UPDATED_EVENT, handleRequestsUpdated);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", refreshCount);
      window.removeEventListener(
        DONATION_REQUESTS_UPDATED_EVENT,
        handleRequestsUpdated,
      );
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      requestCountRequestIdRef.current += 1;
      requestCountAbortRef.current?.abort();
    };
  }, [loadRequestCount]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  const isActive = (item: NavItem) => {
    if (item.exact) return pathname === item.href;

    const paths = [item.href, ...(item.activePaths ?? [])];

    return paths.some(
      (path) => pathname === path || pathname.startsWith(path + "/"),
    );
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    try {
      setLoggingOut(true);
      await signOut();
      toast.success("Signed out successfully");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const initial = user.name?.trim().charAt(0).toUpperCase() || "U";

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={cn(
          "fixed inset-0 z-[100] bg-zinc-950/55 transition-opacity duration-200 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-[110] flex w-[min(20rem,calc(100vw-2.75rem))] flex-col border-r border-border/90 bg-card pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-2xl shadow-zinc-950/25 transition-transform duration-200 lg:z-50 lg:w-72 lg:translate-x-0 lg:pt-0 lg:pb-0 lg:shadow-none",
          open ? "translate-x-0" : "-translate-x-full",
        )}
        aria-label="Dashboard sidebar"
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-border/80 px-4 lg:h-20 lg:px-5">
          <Link href="/" className="flex items-center gap-2.5 lg:gap-3" onClick={onClose}>
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#B91C1C] text-white shadow-md shadow-red-600/25 lg:h-10 lg:w-10">
              <Droplet className="h-5 w-5 fill-white" />
            </div>
            <div>
              <p className="text-lg leading-none font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Blood<span className="text-[#DC2626]">Link</span>
              </p>
              <p className="mt-1.5 hidden text-[9px] font-bold tracking-[0.2em] text-zinc-400 uppercase lg:block">
                Save Lives
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-muted/60 text-zinc-500 transition hover:bg-red-50 hover:text-[#DC2626] active:scale-95 lg:hidden dark:hover:bg-red-950/30"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User */}
        <div className="px-3.5 pt-3.5 pb-2.5 lg:px-4 lg:pt-4 lg:pb-3">
          <div className="rounded-2xl border border-border/80 bg-muted/40 p-3 lg:p-3.5">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 border-2 border-white shadow-sm lg:h-11 lg:w-11 dark:border-zinc-700">
                <AvatarImage src={user.image ?? undefined} alt={user.name} />
                <AvatarFallback className="bg-gradient-to-br from-[#DC2626] to-[#B91C1C] font-bold text-white">
                  {initial}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                  {user.name}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <div className="mt-2.5 lg:mt-3">
              <span className="inline-flex items-center rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[9px] font-bold tracking-wide text-[#B91C1C] uppercase ring-1 ring-red-200/70 ring-inset lg:px-2.5 lg:py-1 lg:text-[10px] dark:bg-red-950/45 dark:text-red-300 dark:ring-red-900/60">
                {roleLabel(role)}
              </span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-3.5 py-2.5 lg:block lg:px-4 lg:py-3">
          <p className="mb-2.5 hidden px-3 text-[10px] font-bold tracking-[0.18em] text-zinc-400 uppercase lg:block">
            Navigation
          </p>
          <ul className="space-y-1.5 lg:space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "group relative flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all lg:min-h-0",
                      active
                        ? "bg-[#FEE2E2]/75 text-[#B91C1C] shadow-[inset_0_0_0_1px_rgba(254,202,202,0.9)] dark:bg-red-950/35 dark:text-red-200 dark:shadow-[inset_0_0_0_1px_rgba(127,29,29,0.5)]"
                        : "text-zinc-600 hover:bg-red-50/60 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-white",
                    )}
                  >
                    {active && (
                      <span className="absolute top-1/2 left-0 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-[#DC2626]" />
                    )}
                    <Icon
                      className={cn(
                        "h-[18px] w-[18px] shrink-0 transition-colors",
                        active ? "text-[#DC2626] dark:text-red-300" : "text-zinc-400 group-hover:text-[#DC2626] dark:group-hover:text-red-300",
                      )}
                    />
                    <span className="min-w-0 flex-1 leading-5">{item.label}</span>
                    {item.badge || active ? (
                      <span className="flex shrink-0 items-center gap-1.5">
                        {item.badge === "donationRequests" ? (
                          <DonationRequestBadge
                            count={requestCount}
                            loading={requestCountLoading}
                            error={requestCountError}
                          />
                        ) : null}
                        {active && !item.badge ? (
                          <ChevronRight className="h-4 w-4 text-[#DC2626]/70 dark:text-red-300/70" />
                        ) : null}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-auto lg:mt-0">
            <div className="my-3.5 border-t border-border/80 lg:my-4" />

            <ul className="space-y-1.5 lg:space-y-1">
              <li>
                <Link
                  href="/"
                  onClick={onClose}
                  className="group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-zinc-600 transition-colors hover:bg-red-50/60 hover:text-zinc-900 lg:min-h-0 dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-white"
                >
                  <Home className="h-[18px] w-[18px] shrink-0 text-zinc-400 group-hover:text-[#DC2626] dark:group-hover:text-red-300" />
                  <span>Back to Home</span>
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="group flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-zinc-600 transition-colors hover:bg-red-50 hover:text-[#B91C1C] disabled:opacity-60 lg:min-h-0 dark:text-zinc-300 dark:hover:bg-red-950/25 dark:hover:text-red-300"
                >
                  <LogOut className="h-[18px] w-[18px] shrink-0 text-zinc-400 group-hover:text-[#DC2626]" />
                  <span>{loggingOut ? "Signing out..." : "Logout"}</span>
                </button>
              </li>
            </ul>
          </div>
        </nav>

        <div className="hidden border-t border-border/80 p-4 lg:block">
          <div className="relative overflow-hidden rounded-2xl border border-red-100 bg-gradient-to-br from-red-50 to-white px-4 py-3.5 dark:border-red-900/50 dark:from-red-950/25 dark:to-card">
            <div className="pointer-events-none absolute -top-6 -right-6 h-16 w-16 rounded-full bg-red-200/40 blur-xl dark:bg-red-900/20" />
            <p className="relative text-xs font-bold text-zinc-900 dark:text-white">BloodLink</p>
            <p className="relative mt-0.5 text-[11px] leading-4 text-muted-foreground">
              Connecting donors. Saving lives.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
