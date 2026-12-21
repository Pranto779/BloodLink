import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-session";

export const instant = false;

export default async function AdminRoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/dashboard/admin");
  }

  if (user.status === "blocked") {
    redirect("/login?error=blocked");
  }

  if (user.role !== "admin") {
    redirect(`/dashboard/${user.role}`);
  }

  return children;
}
