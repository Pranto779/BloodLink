import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-session";

export const instant = false;

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  if (user.status === "blocked") {
    redirect("/login?error=blocked");
  }

  redirect(`/dashboard/${user.role}`);
}
