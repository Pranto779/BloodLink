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
  Settings,
} from "lucide-react";

import { useSession, signOut } from "@/lib/auth-client";
import { toast } from "sonner";

const navLinks = [
  {
    name: "Home",
    href: "/",
  },
  {
    name: "Donation Requests",
    href: "/donation-requests",
  },
  {
    name: "Search Donors",
    href: "/search",
  },
];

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

  // User Role
  const userRole =
    (user as typeof user & { role?: string })?.role?.toLowerCase() ||
    "donor";

  const isAdmin = userRole === "admin";
  const roleName = isAdmin ? "Admin" : "Donor";

  // Avatar Initial
  const avatarLetter = userName.trim().charAt(0).toUpperCase() || "U";

  // Active Navigation
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  // Close Menus
  const closeMenu = () => {
    setMobileOpen(false);
  };

  const closeDropdown = () => {
    setDropdownOpen(false);
  };

  // Close Dropdown on Outside Click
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

  // Close Menus on Route Change
  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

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

  // Avatar JSX
  const avatar = (size: "normal" | "small" = "normal") => {
    const sizeClass =
      size === "small" ? "h-9 w-9 text-sm" : "h-11 w-11 text-base";

    return (
      <div
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-red-100 bg-red-600 font-bold text-white shadow-sm ${sizeClass}`}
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

  // Role Badge JSX
  const roleBadge = (
    <span
      className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase ${
        isAdmin
          ? "bg-purple-100 text-purple-700"
          : "bg-red-50 text-red-600"
      }`}
    >
      {roleName}
    </span>
  );

  if (isDashboardRoute) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 backdrop-blur-xl">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-2.5"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 shadow-lg shadow-red-200">
            <Droplet
              size={28}
              strokeWidth={2.5}
              fill="white"
              className="text-white"
            />
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-gray-900">
              Blood<span className="text-red-600">Link</span>
            </h1>

            <p className="text-[10px] font-semibold tracking-[2px] text-gray-400">
              SAVE LIVES TOGETHER
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative py-2 text-sm font-semibold transition-colors ${
                isActive(link.href)
                  ? "text-red-600"
                  : "text-gray-600 hover:text-red-600"
              }`}
            >
              {link.name}

              {isActive(link.href) && (
                <span className="absolute -bottom-1 left-0 h-0.5 w-full rounded-full bg-red-600" />
              )}
            </Link>
          ))}
        </div>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-3 lg:flex">
          {isPending ? (
            <div className="flex h-11 w-11 items-center justify-center">
              <Loader2
                className="animate-spin text-red-600"
                size={22}
              />
            </div>
          ) : user ? (
            <div className="relative" ref={dropdownRef}>

              {/* Profile Button */}
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-3 rounded-full border border-gray-100 bg-white py-1.5 pl-1.5 pr-3 transition hover:border-red-200 hover:bg-red-50/50"
                aria-expanded={dropdownOpen}
                aria-label="Open profile menu"
              >
                {avatar()}

                <div className="text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="max-w-[110px] truncate text-sm font-bold text-gray-800">
                      {userName}
                    </span>

                    {roleBadge}
                  </div>

                  <p className="text-[11px] text-gray-400">
                    My Account
                  </p>
                </div>

                <ChevronDown
                  size={16}
                  className={`text-gray-400 transition-transform ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Desktop Dropdown */}
              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-3 w-72 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl shadow-gray-200/60">

                  {/* User Information */}
                  <div className="border-b border-gray-100 bg-gray-50/80 p-4">
                    <div className="flex items-center gap-3">
                      {avatar()}

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-gray-900">
                          {userName}
                        </h3>

                        <p className="truncate text-xs text-gray-500">
                          {userEmail}
                        </p>

                        <span
                          className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            isAdmin
                              ? "bg-purple-100 text-purple-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          <ShieldCheck size={12} />
                          {roleName} Account
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Dropdown Links */}
                  <div className="p-2">

                    {/* Dashboard */}
                    <Link
                      href="/dashboard"
                      onClick={closeDropdown}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-gray-700 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <LayoutDashboard size={18} />
                      Dashboard
                      <ChevronRight
                        size={16}
                        className="ml-auto"
                      />
                    </Link>

                    {/* Profile */}
                    <Link
                      href="/dashboard/profile"
                      onClick={closeDropdown}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-gray-700 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <UserRound size={18} />
                      Profile
                      <ChevronRight
                        size={16}
                        className="ml-auto"
                      />
                    </Link>

                    {/* Settings */}
                    <Link
                      href="/dashboard/settings"
                      onClick={closeDropdown}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-gray-700 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Settings size={18} />
                      Settings
                      <ChevronRight
                        size={16}
                        className="ml-auto"
                      />
                    </Link>
                  </div>

                  {/* Logout */}
                  <div className="border-t border-gray-100 p-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {isLoggingOut ? (
                        <Loader2
                          size={18}
                          className="animate-spin"
                        />
                      ) : (
                        <LogOut size={18} />
                      )}

                      {isLoggingOut
                        ? "Logging out..."
                        : "Logout"}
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
                className="rounded-full px-5 py-2.5 text-sm font-bold text-gray-700 transition hover:bg-gray-100"
              >
                Login
              </Link>

              {/* Register */}
              <Link
                href="/register"
                className="flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-red-200 transition hover:bg-red-700 hover:shadow-lg"
              >
                <Heart size={16} />
                Join as Donor
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-800 transition hover:bg-red-50 hover:text-red-600 lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <X size={23} />
          ) : (
            <Menu size={23} />
          )}
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-gray-100 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">

            {/* Mobile Navigation */}
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive(link.href)
                    ? "bg-red-50 text-red-600"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {link.name}
                <ChevronRight size={17} />
              </Link>
            ))}

            {/* Mobile Authentication */}
            <div className="mt-3 border-t border-gray-100 pt-4">
              {isPending ? (
                <div className="flex justify-center py-4">
                  <Loader2
                    className="animate-spin text-red-600"
                    size={22}
                  />
                </div>
              ) : user ? (
                <div className="space-y-3">

                  {/* User Information */}
                  <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">
                    {avatar("small")}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-sm font-bold text-gray-900">
                          {userName}
                        </h3>

                        {roleBadge}
                      </div>

                      <p className="truncate text-xs text-gray-500">
                        {userEmail}
                      </p>
                    </div>
                  </div>

                  {/* Dashboard */}
                  <Link
                    href="/dashboard"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-xl border border-gray-100 px-4 py-3 text-sm font-bold text-gray-700 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                    <ChevronRight
                      size={17}
                      className="ml-auto"
                    />
                  </Link>

                  {/* Profile */}
                  <Link
                    href="/dashboard/profile"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-xl border border-gray-100 px-4 py-3 text-sm font-bold text-gray-700 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <UserRound size={18} />
                    Profile
                    <ChevronRight
                      size={17}
                      className="ml-auto"
                    />
                  </Link>

                  {/* Settings */}
                  <Link
                    href="/dashboard/settings"
                    onClick={closeMenu}
                    className="flex items-center gap-3 rounded-xl border border-gray-100 px-4 py-3 text-sm font-bold text-gray-700 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Settings size={18} />
                    Settings
                    <ChevronRight
                      size={17}
                      className="ml-auto"
                    />
                  </Link>

                  {/* Logout */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 py-3 text-sm font-bold text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                  >
                    {isLoggingOut ? (
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <LogOut size={18} />
                    )}

                    {isLoggingOut
                      ? "Logging out..."
                      : "Logout"}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">

                  {/* Login */}
                  <Link
                    href="/login"
                    onClick={closeMenu}
                    className="rounded-full border border-gray-200 py-3 text-center text-sm font-bold text-gray-800 transition hover:bg-gray-50"
                  >
                    Login
                  </Link>

                  {/* Register */}
                  <Link
                    href="/register"
                    onClick={closeMenu}
                    className="flex items-center justify-center gap-2 rounded-full bg-red-600 py-3 text-sm font-bold text-white transition hover:bg-red-700"
                  >
                    <Heart size={17} />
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
