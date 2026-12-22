import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-session";
import { DonorDashboard } from "@/components/dashboard/donor-dashboard";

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

  return <DonorDashboard donorName={user.name} />;
}
