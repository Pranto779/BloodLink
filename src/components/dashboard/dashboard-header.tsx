"use client";

import { Menu, Droplet } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/app/components/theme-toggle";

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
  const initial = user.name?.trim().charAt(0).toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200/80 bg-white/90 backdrop-blur">
      <div className="flex h-20 items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onMenuClick}
          className="shrink-0 lg:hidden"
          aria-label="Open sidebar menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-lg font-semibold tracking-tight text-gray-900 sm:text-xl">
              {title}
            </h1>
          </div>
          {description ? (
            <p className="truncate text-sm text-gray-500">{description}</p>
          ) : null}
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-red-100 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 sm:flex">
          <Droplet className="h-3.5 w-3.5 fill-red-600 text-red-600" />
          BloodLink
        </div>

        <div className="flex items-center gap-3 border-l border-gray-200 pl-4">
          <ThemeToggle />
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-gray-900">{user.name}</p>
            <p className="text-xs text-gray-500">{roleLabel(user.role)}</p>
          </div>
          <Avatar className="h-10 w-10 border border-gray-200">
            <AvatarImage src={user.image ?? undefined} alt={user.name} />
            <AvatarFallback className="bg-red-50 font-semibold text-red-700">{initial}</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
