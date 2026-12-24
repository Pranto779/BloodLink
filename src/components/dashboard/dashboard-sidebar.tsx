"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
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

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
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
      { label: "All Blood Donation Requests", href: `${base}/all-blood-donation-requests`, icon: ClipboardList },
      ...commonEnd,
    ];
  }

  if (role === "volunteer") {
    return [
      { label: "Dashboard", href: base, icon: LayoutDashboard, exact: true },
      { label: "All Blood Donation Requests", href: `${base}/all-blood-donation-requests`, icon: ClipboardList },
      ...commonEnd,
    ];
  }

  return [
    { label: "Dashboard", href: base, icon: LayoutDashboard, exact: true },
    { label: "My Donation Requests", href: `${base}/my-donation-requests`, icon: ClipboardList },
    { label: "Create Donation Request", href: `${base}/create-donation-request`, icon: PlusCircle },
    ...commonEnd,
  ];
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
  const navItems = getNavItems(role);

  const isActive = (item: NavItem) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(item.href + "/");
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
          "fixed inset-0 z-40 bg-zinc-950/45 backdrop-blur-sm transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border/90 bg-card transition-transform duration-200 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
        aria-label="Dashboard sidebar"
      >
        {/* Brand */}
        <div className="flex h-20 items-center justify-between border-b border-border/80 px-5">
          <Link href="/" className="flex items-center gap-3" onClick={onClose}>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#B91C1C] text-white shadow-md shadow-red-600/25">
              <Droplet className="h-5 w-5 fill-white" />
            </div>
            <div>
              <p className="text-lg leading-none font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Blood<span className="text-[#DC2626]">Link</span>
              </p>
              <p className="mt-1.5 text-[9px] font-bold tracking-[0.2em] text-zinc-400 uppercase">
                Save Lives
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-red-50 hover:text-[#DC2626] lg:hidden dark:hover:bg-red-950/30"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User */}
        <div className="px-4 pt-4 pb-3">
          <div className="rounded-2xl border border-border/80 bg-muted/40 p-3.5">
            <div className="flex items-center gap-3">
              <Avatar className="h-11 w-11 border-2 border-white shadow-sm dark:border-zinc-700">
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
            <div className="mt-3">
              <span className="inline-flex items-center rounded-full bg-[#FEE2E2] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#B91C1C] uppercase ring-1 ring-red-200/70 ring-inset dark:bg-red-950/45 dark:text-red-300 dark:ring-red-900/60">
                {roleLabel(role)}
              </span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-4 py-3">
          <p className="mb-2.5 px-3 text-[10px] font-bold tracking-[0.18em] text-zinc-400 uppercase">
            Navigation
          </p>
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all",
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
                    <span className="flex-1 leading-5">{item.label}</span>
                    {active ? <ChevronRight className="h-4 w-4 text-[#DC2626]/70 dark:text-red-300/70" /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="my-4 border-t border-border/80" />

          <ul className="space-y-1">
            <li>
              <Link
                href="/"
                onClick={onClose}
                className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-zinc-600 transition-colors hover:bg-red-50/60 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-white"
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
                className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-zinc-600 transition-colors hover:bg-red-50 hover:text-[#B91C1C] disabled:opacity-60 dark:text-zinc-300 dark:hover:bg-red-950/25 dark:hover:text-red-300"
              >
                <LogOut className="h-[18px] w-[18px] shrink-0 text-zinc-400 group-hover:text-[#DC2626]" />
                <span>{loggingOut ? "Signing out..." : "Logout"}</span>
              </button>
            </li>
          </ul>
        </nav>

        <div className="border-t border-border/80 p-4">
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
