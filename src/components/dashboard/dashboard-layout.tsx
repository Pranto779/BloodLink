"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardHeader } from "./dashboard-header";
import type { AppRole } from "@/lib/auth-session";

interface DashboardLayoutProps {
  children: React.ReactNode;
  user: {
    name: string;
    email: string;
    image?: string | null;
  };
  role: AppRole;
}

function getPageMeta(pathname: string): { title: string; description: string } {
  if (pathname === "/dashboard") {
    return {
      title: "Dashboard Overview",
      description: "Track your BloodLink activity and key information at a glance.",
    };
  }
  if (pathname === "/dashboard/donor") {
    return {
      title: "Donor Dashboard",
      description: "Track your donation requests and BloodLink activity at a glance.",
    };
  }
  if (pathname === "/dashboard/admin") {
    return {
      title: "Admin Dashboard",
      description: "Monitor users, donation requests, funding, and recent activity.",
    };
  }
  if (pathname === "/dashboard/volunteer") {
    return {
      title: "Volunteer Dashboard",
      description: "Track blood donation requests and recent activity at a glance.",
    };
  }
  if (pathname.endsWith("/profile")) {
    return { title: "My Profile", description: "View and manage your personal information." };
  }
  if (pathname.includes("/my-donation-requests")) {
    return { title: "My Donation Requests", description: "Manage and track your donation requests." };
  }
  if (pathname.includes("/create-donation-request")) {
    return { title: "Create Donation Request", description: "Submit a new blood donation request." };
  }
  if (pathname.includes("/all-users")) {
    return { title: "All Users", description: "Manage registered users, roles, and account status." };
  }
  if (pathname.includes("/all-blood-donation-request")) {
    return { title: "All Blood Donation Requests", description: "Review and manage all donation requests." };
  }
  if (pathname.startsWith("/dashboard/funding")) {
    return { title: "Funding", description: "Support BloodLink and view contributor funding records." };
  }
  if (pathname.startsWith("/ai-assistant")) {
    return { title: "AI Assistant", description: "Ask questions about blood donation and BloodLink." };
  }
  return { title: "Dashboard", description: "Manage your BloodLink account." };
}

export function DashboardLayout({ children, user, role }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const meta = getPageMeta(pathname);

  return (
    <div className="min-h-screen bg-[#FFF8F8] dark:bg-[#18181B]">
      <DashboardSidebar
        role={role}
        user={user}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen min-w-0 lg:pl-72">
        <DashboardHeader
          title={meta.title}
          description={meta.description}
          user={{ name: user.name, image: user.image, role }}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-7xl min-w-0">{children}</div>
        </main>
      </div>
    </div>
  );
}
