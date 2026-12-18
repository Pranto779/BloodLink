
"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Heart,
  ChevronRight,
  Droplet,
} from "lucide-react";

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
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const closeMenu = () => setMobileOpen(false);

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
              Blood<span className="text-red-600">Bridge</span>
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

        {/* Desktop Buttons */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/login"
            className="rounded-full px-5 py-2.5 text-sm font-bold text-gray-700 transition hover:bg-gray-100"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-red-200 transition hover:bg-red-700 hover:shadow-lg"
          >
            <Heart size={16} />
            Join as Donor
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-800 transition hover:bg-red-50 hover:text-red-600 lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-gray-100 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">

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

            {/* Mobile Auth Buttons */}
            <div className="mt-3 flex flex-col gap-3 border-t border-gray-100 pt-4">
              <Link
                href="/login"
                onClick={closeMenu}
                className="rounded-full border border-gray-200 py-3 text-center text-sm font-bold text-gray-800 transition hover:bg-gray-50"
              >
                Login
              </Link>

              <Link
                href="/register"
                onClick={closeMenu}
                className="flex items-center justify-center gap-2 rounded-full bg-red-600 py-3 text-sm font-bold text-white transition hover:bg-red-700"
              >
                <Heart size={17} />
                Join as Donor
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
