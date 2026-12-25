"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Droplet, Home, LogOut, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { signOut } from "@/lib/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/app/components/theme-toggle";
import { LiveClock } from "@/app/components/live-clock";

interface DashboardHeaderProps {
  onMenuClick: () => void;
  title: string;
  description?: string;
  user: {
    name: string;
    image?: string | null;
    role: string;
  };
}

function roleLabel(role: string) {
  if (role === "admin") return "Admin";
  if (role === "volunteer") return "Volunteer";
  return "Donor";
}

export function DashboardHeader({ onMenuClick, title, description, user }: DashboardHeaderProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const initial = user.name?.trim().charAt(0).toUpperCase() || "U";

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
      setLoggingOut(false);
    }
  };

  const mobileActionClass =
    "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-xs transition-all hover:border-red-200 hover:bg-red-50 hover:text-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:pointer-events-none disabled:opacity-60 lg:hidden dark:hover:bg-red-950/25";

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/70 dark:bg-[#18181B]/80 dark:supports-[backdrop-filter]:bg-[#18181B]/70">
      <div className="flex h-16 items-center gap-2.5 px-3.5 sm:h-20 sm:gap-4 sm:px-6 lg:px-8">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onMenuClick}
          className="h-10 w-10 shrink-0 rounded-xl sm:h-9 sm:w-9 lg:hidden"
          aria-label="Open sidebar menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-base font-extrabold tracking-tight text-zinc-900 sm:text-xl dark:text-white">
              {title}
            </h1>
          </div>
          <div className="mt-1 lg:hidden">
            <LiveClock variant="inline" />
          </div>
          {description ? (
            <p className="mt-0.5 hidden truncate text-xs text-muted-foreground lg:block lg:text-[13px]">{description}</p>
          ) : null}
        </div>

        <div className="hidden items-center gap-1.5 rounded-full border border-red-100 bg-red-50/80 px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#B91C1C] uppercase md:flex dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          <Droplet className="h-3.5 w-3.5 fill-[#DC2626] text-[#DC2626] dark:fill-red-400 dark:text-red-400" />
          BloodLink
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3 sm:border-l sm:border-border/80 sm:pl-4">
          <div className="hidden lg:flex">
            <LiveClock variant="pill" />
          </div>
          <ThemeToggle />
          <Link
            href="/"
            aria-label="Back to Home"
            title="Back to Home"
            className={mobileActionClass}
          >
            <Home className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="sr-only">Back to Home</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            aria-label={loggingOut ? "Signing out" : "Logout"}
            title="Logout"
            className={mobileActionClass}
          >
            {loggingOut ? (
              <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
            <span className="sr-only">{loggingOut ? "Signing out..." : "Logout"}</span>
          </button>
          <div className="hidden text-right sm:block">
            <p className="max-w-[140px] truncate text-[13px] font-bold text-zinc-900 dark:text-white">{user.name}</p>
            <p className="text-[11px] font-medium text-muted-foreground">{roleLabel(user.role)}</p>
          </div>
          <Avatar className="hidden h-10 w-10 border-2 border-white shadow-sm sm:flex dark:border-zinc-700">
            <AvatarImage src={user.image ?? undefined} alt={user.name} />
            <AvatarFallback className="bg-gradient-to-br from-[#DC2626] to-[#B91C1C] font-bold text-white">
              {initial}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
