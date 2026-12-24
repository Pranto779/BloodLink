"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import {
  Menu,
  X,
  Heart,
  ChevronRight,
  Droplet,
  LayoutDashboard,
  LogOut,
  UserRound,
  ChevronDown,
  ShieldCheck,
  Loader2,
} from "lucide-react";

import { useSession, signOut } from "@/lib/auth-client";
import { toast } from "sonner";
import { ThemeToggle } from "./theme-toggle";
import { LiveClock } from "./live-clock";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Donation Requests", href: "/donation-requests" },
  { name: "Search Donors", href: "/search" },
  { name: "Funding", href: "/dashboard/funding" },
];

const roleConfig = {
  donor: {
    name: "Donor",
    dashboard: "/dashboard/donor",
    badge: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
  },
  admin: {
    name: "Admin",
    dashboard: "/dashboard/admin",
    badge: "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900",
  },
  volunteer: {
    name: "Volunteer",
    dashboard: "/dashboard/volunteer",
    badge: "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
  },
};

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const isDashboardRoute = pathname.startsWith("/dashboard");

  const { data: session, isPending } = useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const user = session?.user;

  const userName = user?.name || "User";
  const userEmail = user?.email || "";
  const userImage = user?.image;

  // Dynamic User Role
  const userRole =
    (user as typeof user & { role?: string })?.role?.toLowerCase() ||
    "donor";

  const currentRole =
    roleConfig[userRole as keyof typeof roleConfig] || roleConfig.donor;

  const roleName = currentRole.name;
  const dashboardLink = currentRole.dashboard;

  // Avatar Initial
  const avatarLetter = userName.trim().charAt(0).toUpperCase() || "U";

  // Active Navigation
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  // Close Menus
  const closeMenu = () => setMobileOpen(false);
  const closeDropdown = () => setDropdownOpen(false);

  // Outside Click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Logout
  const handleLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);

      await signOut();

      setDropdownOpen(false);
      setMobileOpen(false);

      toast.success("Logged Out Successfully", {
        description:
          "You have been logged out of your BloodLink account.",
      });

      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout Error:", error);

      toast.error("Logout Failed", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Avatar
  const avatar = (size: "normal" | "small" = "normal") => {
    const sizeClass =
      size === "small" ? "h-9 w-9 text-sm" : "h-10 w-10 text-sm";

    return (
      <div
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#DC2626] to-[#B91C1C] font-bold text-white ring-2 ring-white shadow-sm dark:ring-zinc-800 ${sizeClass}`}
      >
        {userImage ? (
          <img
            src={userImage}
            alt={userName}
            className="h-full w-full object-cover"
          />
        ) : (
          avatarLetter
        )}
      </div>
    );
  };

  // Dynamic Role Badge
  const roleBadge = (
    <span
      className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold tracking-wider uppercase ${currentRole.badge}`}
    >
      {roleName}
    </span>
  );

  // Hide Navbar on Dashboard
  if (isDashboardRoute) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-white/85 backdrop-blur-xl supports-[backdrop-filter]:bg-white/75 dark:bg-[#18181B]/85 dark:supports-[backdrop-filter]:bg-[#18181B]/75">
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <div className="group flex shrink-0 items-center gap-3">
          <Link
            href="/"
            onClick={closeMenu}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#B91C1C] text-white shadow-md shadow-red-600/25 transition-transform duration-300 group-hover:-translate-y-0.5"
          >
            <Droplet
              size={22}
              strokeWidth={2.4}
              fill="white"
              className="text-white"
            />
          </Link>

          <div className="flex flex-col">
            <Link href="/" onClick={closeMenu}>
              <h1 className="text-[21px] leading-none font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Blood<span className="text-[#DC2626]">Link</span>
              </h1>
            </Link>

            <div className="mt-1.5">
              <LiveClock variant="brand" />
            </div>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 rounded-full border border-border/70 bg-muted/40 p-1 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all ${
                isActive(link.href)
                  ? "bg-white text-[#B91C1C] shadow-sm dark:bg-zinc-800 dark:text-red-300"
                  : "text-zinc-600 hover:bg-white/70 hover:text-[#DC2626] dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-red-300"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <ThemeToggle />

          {isPending ? (
            <div className="flex h-10 w-10 items-center justify-center">
              <Loader2 className="animate-spin text-[#DC2626]" size={20} />
            </div>
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              {/* Profile Button */}
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-full border border-border/80 bg-white py-1.5 pr-3 pl-1.5 shadow-xs transition-all hover:border-red-200 hover:shadow-sm dark:bg-zinc-800/60 dark:hover:border-red-900"
                aria-expanded={dropdownOpen}
                aria-label="Open profile menu"
              >
                {avatar()}

                <div className="text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="max-w-[110px] truncate text-[13px] font-bold text-zinc-800 dark:text-white">
                      {userName}
                    </span>
                    {roleBadge}
                  </div>

                  <p className="text-[10px] font-medium text-zinc-400">
                    My Account
                  </p>
                </div>

                <ChevronDown
                  size={15}
                  className={`text-zinc-400 transition-transform duration-200 ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Desktop Dropdown */}
              {dropdownOpen && (
                <div className="absolute top-full right-0 mt-2.5 w-72 overflow-hidden rounded-2xl border border-border bg-white shadow-xl shadow-zinc-950/10 dark:bg-zinc-900">
                  {/* User Information */}
                  <div className="border-b border-border bg-red-50/40 p-4 dark:bg-red-950/15">
                    <div className="flex items-center gap-3">
                      {avatar()}

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                          {userName}
                        </h3>

                        <p className="truncate text-xs text-zinc-500">
                          {userEmail}
                        </p>

                        <span
                          className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${currentRole.badge}`}
                        >
                          <ShieldCheck size={12} />
                          {roleName} Account
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Dropdown Links */}
                  <div className="p-2">
                    <Link
                      href={dashboardLink}
                      onClick={closeDropdown}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-200 dark:hover:bg-red-950/25 dark:hover:text-red-300"
                    >
                      <LayoutDashboard size={17} />
                      Dashboard
                      <ChevronRight size={15} className="ml-auto opacity-50" />
                    </Link>

                    <Link
                      href={`${dashboardLink}/profile`}
                      onClick={closeDropdown}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-200 dark:hover:bg-red-950/25 dark:hover:text-red-300"
                    >
                      <UserRound size={17} />
                      Profile
                      <ChevronRight size={15} className="ml-auto opacity-50" />
                    </Link>
                  </div>

                  {/* Logout */}
                  <div className="border-t border-border p-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-[#DC2626] transition hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-950/30"
                    >
                      {isLoggingOut ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <LogOut size={17} />
                      )}

                      {isLoggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Login */}
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-200 dark:hover:bg-red-950/25"
              >
                Login
              </Link>

              {/* Register */}
              <Link
                href="/register"
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-600/25"
              >
                <Heart size={15} fill="currentColor" />
                Join as Donor
              </Link>
            </>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white text-zinc-700 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:bg-zinc-800 dark:text-white"
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-border bg-white px-4 pt-3 pb-5 shadow-xl shadow-zinc-950/5 lg:hidden dark:bg-[#18181B]">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {/* Mobile Navigation */}
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive(link.href)
                    ? "bg-red-50 text-[#B91C1C] dark:bg-red-950/30 dark:text-red-300"
                    : "text-zinc-700 hover:bg-red-50/60 dark:text-zinc-200 dark:hover:bg-zinc-800"
                }`}
              >
                {link.name}
                <ChevronRight size={17} className="opacity-50" />
              </Link>
            ))}

            {/* Mobile Authentication */}
            <div className="mt-3 border-t border-border pt-4">
              {isPending ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="animate-spin text-[#DC2626]" size={22} />
                </div>
              ) : user ? (
                <div className="space-y-2.5">
                  {/* User Information */}
                  <div className="flex items-center gap-3 rounded-2xl border border-border bg-red-50/40 p-3 dark:bg-red-950/15">
                    {avatar("small")}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-sm font-bold text-zinc-900 dark:text-white">
                          {userName}
                        </h3>
                        {roleBadge}
                      </div>

                      <p className="truncate text-xs text-zinc-500">
                        {userEmail}
                      </p>
                    </div>
                  </div>

                  {/* Dashboard */}
                  <Link
                    href={dashboardLink}
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm font-bold text-zinc-700 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-200 dark:hover:bg-red-950/20"
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                    <ChevronRight size={17} className="ml-auto opacity-50" />
                  </Link>

                  {/* Profile */}
                  <Link
                    href={`${dashboardLink}/profile`}
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm font-bold text-zinc-700 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-zinc-200 dark:hover:bg-red-950/20"
                  >
                    <UserRound size={18} />
                    Profile
                    <ChevronRight size={17} className="ml-auto opacity-50" />
                  </Link>

                  {/* Logout */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 py-3 text-sm font-bold text-[#DC2626] transition hover:bg-[#DC2626] hover:text-white disabled:opacity-50 dark:bg-red-950/30 dark:text-red-300"
                  >
                    {isLoggingOut ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <LogOut size={18} />
                    )}

                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {/* Login */}
                  <Link
                    href="/login"
                    onClick={closeMenu}
                    className="rounded-xl border border-border py-3 text-center text-sm font-bold text-zinc-800 transition hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] dark:text-white dark:hover:bg-red-950/20"
                  >
                    Login
                  </Link>

                  {/* Register */}
                  <Link
                    href="/register"
                    onClick={closeMenu}
                    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] py-3 text-sm font-bold text-white transition hover:opacity-95"
                  >
                    <Heart size={16} fill="currentColor" />
                    Join as Donor
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
