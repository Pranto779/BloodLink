import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-session";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";

export const instant = false;

export default async function DonorDashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/dashboard/donor");
  }

  if (user.status === "blocked") {
    redirect("/login?error=blocked");
  }

  if (user.role !== "donor") {
    redirect(`/dashboard/${user.role}`);
  }

  return <DashboardOverview role="donor" />;
}
