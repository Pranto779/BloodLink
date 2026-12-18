import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-session";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";

export default async function FundingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/funding");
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
