import { redirect } from "next/navigation";
import { getCurrentUser, type AppRole } from "@/lib/auth-session";
import { ProfileForm } from "./profile-form";

/**
 * Shared server-rendered profile section used by the donor, volunteer and
 * admin profile pages. It guards the route for the expected role and passes
 * the current user's details to the editable profile form.
 */
export async function ProfileSection({ role }: { role: AppRole }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?callbackUrl=/dashboard/${role}/profile`);
  }

  if (user.status === "blocked") {
    redirect("/login?error=blocked");
  }

  if (user.role !== role) {
    redirect(`/dashboard/${user.role}/profile`);
  }

  return (
    <ProfileForm
      initialValues={{
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
        status: user.status,
        bloodGroup: user.bloodGroup,
        district: user.district,
        upazila: user.upazila,
      }}
    />
  );
}
