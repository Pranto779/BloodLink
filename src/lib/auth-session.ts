import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export type AppRole = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: AppRole;
  status: UserStatus;
  bloodGroup?: string | null;
  district?: string | null;
  districtId?: string | null;
  upazila?: string | null;
  upazilaId?: string | null;
}

export async function getServerSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getServerSession();
  if (!session?.user) return null;
  const user = session.user as typeof session.user & {
    role?: string;
    status?: string;
    bloodGroup?: string;
    district?: string;
    districtId?: string;
    upazila?: string;
    upazilaId?: string;
  };

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    role: (user.role as AppRole) || "donor",
    status: (user.status as UserStatus) || "active",
    bloodGroup: user.bloodGroup ?? null,
    district: user.district ?? null,
    districtId: user.districtId ?? null,
    upazila: user.upazila ?? null,
    upazilaId: user.upazilaId ?? null,
  };
}
