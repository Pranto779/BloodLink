import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-session";

export const instant = false;

export default async function DonorRoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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

  return children;
}
