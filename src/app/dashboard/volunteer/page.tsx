import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-session";
import { VolunteerDashboard } from "@/components/dashboard/volunteer-dashboard";

export const instant = false;

export default async function VolunteerDashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/dashboard/volunteer");
  }

  if (user.status === "blocked") {
    redirect("/login?error=blocked");
  }

  if (user.role !== "volunteer") {
    redirect(`/dashboard/${user.role}`);
  }

  return <VolunteerDashboard volunteerName={user.name} />;
}
