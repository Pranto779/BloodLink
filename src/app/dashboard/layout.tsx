import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-session";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";

export const instant = false;

export default async function DashboardRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  if (user.status === "blocked") {
    redirect("/login?error=blocked");
  }

  return (
    <DashboardLayout
      role={user.role}
      user={{
        name: user.name,
        email: user.email,
        image: user.image,
      }}
    >
      {children}
    </DashboardLayout>
  );
}
