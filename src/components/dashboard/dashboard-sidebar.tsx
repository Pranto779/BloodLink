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
  CreditCard,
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
    { label: "Payments", href: "/dashboard/payments", icon: CreditCard },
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
          "fixed inset-0 z-40 bg-gray-900/40 backdrop-blur-[2px] transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-gray-200 bg-white shadow-sm transition-transform duration-200 lg:translate-x-0 lg:shadow-none",
          open ? "translate-x-0" : "-translate-x-full",
        )}
        aria-label="Dashboard sidebar"
      >
        {/* Brand */}
        <div className="flex h-20 items-center justify-between border-b border-gray-100 px-6">
          <Link href="/" className="flex items-center gap-3" onClick={onClose}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm shadow-red-200">
              <Droplet className="h-5 w-5 fill-white" />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight text-gray-900">
                Blood<span className="text-red-600">Link</span>
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
                Save Lives
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User */}
        <div className="border-b border-gray-100 px-5 py-5">
          <div className="flex items-center gap-3">
            <Avatar className="h-11 w-11 border border-gray-200">
              <AvatarImage src={user.image ?? undefined} alt={user.name} />
              <AvatarFallback className="bg-red-50 font-semibold text-red-700">
                {initial}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900">{user.name}</p>
              <p className="truncate text-xs text-gray-500">{user.email}</p>
            </div>
          </div>
          <div className="mt-3">
            <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 ring-1 ring-inset ring-red-100">
              {roleLabel(role)}
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-400">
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
                      "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-red-50 text-red-700 ring-1 ring-inset ring-red-100"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5 shrink-0",
                        active ? "text-red-600" : "text-gray-400 group-hover:text-gray-600",
                      )}
                    />
                    <span className="flex-1">{item.label}</span>
                    {active ? <ChevronRight className="h-4 w-4 text-red-400" /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="my-5 border-t border-gray-100" />

          <ul className="space-y-1">
            <li>
              <Link
                href="/"
                onClick={onClose}
                className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
              >
                <Home className="h-5 w-5 shrink-0 text-gray-400 group-hover:text-gray-600" />
                <span>Back to Home</span>
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
              >
                <LogOut className="h-5 w-5 shrink-0 text-gray-400 group-hover:text-red-600" />
                <span>{loggingOut ? "Signing out..." : "Logout"}</span>
              </button>
            </li>
          </ul>
        </nav>

        <div className="border-t border-gray-100 px-5 py-4">
          <div className="rounded-xl bg-gray-50 px-4 py-3">
            <p className="text-xs font-semibold text-gray-700">BloodLink</p>
            <p className="mt-0.5 text-[11px] text-gray-500">Connecting donors. Saving lives.</p>
          </div>
        </div>
      </aside>
    </>
  );
}
