"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  BadgeCheck,
  Camera,
  Droplet,
  Loader2,
  LockKeyhole,
  Mail,
  MapPin,
  MapPinned,
  Pencil,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  User as UserIcon,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { updateProfile } from "@/services/profile.service";
import { uploadImage } from "@/services/upload.service";
import { cn } from "@/lib/utils";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const MAX_IMAGE_SIZE_MB = 5;

const ROLE_META: Record<string, { label: string; blurb: string }> = {
  donor: { label: "Donor", blurb: "Create requests and help save lives." },
  volunteer: { label: "Volunteer", blurb: "Coordinate requests and support donors." },
  admin: { label: "Admin", blurb: "Oversee users, requests, and funding." },
};

export interface ProfileFormValues {
  name: string;
  email: string;
  image?: string | null;
  role: string;
  status: string;
  bloodGroup?: string | null;
  district?: string | null;
  upazila?: string | null;
}

export function ProfileForm({ initialValues }: { initialValues: ProfileFormValues }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<ProfileFormValues>(initialValues);
  const [values, setValues] = useState({
    name: initialValues.name ?? "",
    bloodGroup: initialValues.bloodGroup ?? "",
    district: initialValues.district ?? "",
    upazila: initialValues.upazila ?? "",
  });

  const initial = profile.name?.trim().charAt(0).toUpperCase() || "U";
  const roleMeta = ROLE_META[profile.role?.toLowerCase()] ?? {
    label: profile.role || "Member",
    blurb: "Manage your BloodLink profile.",
  };
  const locationLabel = [profile.upazila, profile.district].filter(Boolean).join(", ") || "Not set";
  const isActive = profile.status === "active";
  const profileFields = [profile.name, profile.bloodGroup, profile.district, profile.upazila, profile.image];
  const completeness = Math.round((profileFields.filter(Boolean).length / profileFields.length) * 100);
  const strengthLabel = completeness === 100 ? "All set" : completeness >= 60 ? "Looking good" : "Getting started";

  const handleCancel = () => {
    setValues({
      name: profile.name ?? "",
      bloodGroup: profile.bloodGroup ?? "",
      district: profile.district ?? "",
      upazila: profile.upazila ?? "",
    });
    setEditing(false);
  };

  const handleImageSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file", {
        description: "Supported formats include PNG, JPG, WebP, and GIF.",
      });
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      toast.error("Image is too large", {
        description: `Please choose an image smaller than ${MAX_IMAGE_SIZE_MB} MB.`,
      });
      return;
    }

    setImageUploading(true);
    const toastId = toast.loading("Uploading profile photo...", {
      description: "Updating your BloodLink picture.",
    });

    try {
      const image = await uploadImage(file);

      const res = await updateProfile({ image });
      const json = (await res.json()) as {
        user?: Partial<ProfileFormValues>;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Failed to update photo");

      setProfile((current) => ({
        ...current,
        image: json.user?.image ?? image,
      }));
      toast.success("Profile photo updated", {
        id: toastId,
        description: "Your new photo is now visible across BloodLink.",
      });
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update photo", {
        id: toastId,
        description: "Your photo was not changed. Please try again.",
      });
    } finally {
      setImageUploading(false);
    }
  };

  const handleImageRemove = async () => {
    setImageUploading(true);
    const toastId = toast.loading("Removing profile photo...", {
      description: "Updating your BloodLink picture.",
    });

    try {
      const res = await updateProfile({ image: null });
      const json = (await res.json()) as {
        user?: Partial<ProfileFormValues>;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Failed to remove photo");

      setProfile((current) => ({ ...current, image: null }));
      toast.success("Profile photo removed", {
        id: toastId,
        description: "You can upload a new photo anytime.",
      });
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to remove photo", {
        id: toastId,
        description: "Your photo was not removed. Please try again.",
      });
    } finally {
      setImageUploading(false);
    }
  };

  const handleSave = async () => {
    if (!values.name.trim()) {
      toast.error("Name is required", {
        description: "Please enter your full name before saving.",
      });
      return;
    }
    if (!values.bloodGroup) {
      toast.error("Blood group is required", {
        description: "Select your blood group so we can match requests accurately.",
      });
      return;
    }
    if (!values.district.trim()) {
      toast.error("District is required", {
        description: "Add the district where you are available to donate.",
      });
      return;
    }
    if (!values.upazila.trim()) {
      toast.error("Upazila is required", {
        description: "Add your upazila to complete your location details.",
      });
      return;
    }

    setSaving(true);
    const toastId = toast.loading("Saving your changes...", {
      description: "Updating your profile details.",
    });

    try {
      const res = await updateProfile(values);
      const json = (await res.json()) as {
        user?: Partial<ProfileFormValues>;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Failed to update profile");

      const updated = json.user ?? {};
      setProfile((current) => ({
        ...current,
        name: updated.name ?? values.name,
        bloodGroup: updated.bloodGroup ?? values.bloodGroup,
        district: updated.district ?? values.district,
        upazila: updated.upazila ?? values.upazila,
      }));
      setEditing(false);
      toast.success("Profile updated successfully", {
        id: toastId,
        description: "Your latest details have been saved.",
      });
      // Sync server-rendered data (e.g. the sidebar and header) without a reload.
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update profile", {
        id: toastId,
        description: "Your changes were not saved. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const iconTone = editing ? "text-[#DC2626] dark:text-red-300" : "text-muted-foreground/80";

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-red-200/70 bg-gradient-to-br from-[#18181B] via-[#241316] to-[#4C1017] p-6 text-white shadow-[0_32px_72px_-42px_rgba(127,29,29,0.85)] sm:p-8 dark:border-red-900/50">
        <div className="brand-grid pointer-events-none absolute inset-0 opacity-25" />
        <div className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-red-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-12 h-72 w-72 rounded-full bg-rose-400/10 blur-3xl" />

        <div className="relative flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 flex-col items-center gap-6 text-center sm:flex-row sm:items-center sm:text-left">
            <div className="relative shrink-0">
              <div className="rounded-full bg-gradient-to-br from-red-400 via-white/20 to-rose-500/40 p-[2px] shadow-[0_20px_45px_-18px_rgba(248,113,113,0.7)]">
                <Avatar className="h-24 w-24 border-4 border-[#241417] shadow-xl sm:h-28 sm:w-28">
                  <AvatarImage src={profile.image ?? undefined} alt={profile.name} />
                  <AvatarFallback className="bg-gradient-to-br from-[#DC2626] via-[#EF4444] to-[#991B1B] text-3xl font-extrabold text-white">
                    {initial}
                  </AvatarFallback>
                </Avatar>
              </div>
              {imageUploading && (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={imageUploading}
                aria-label="Change profile photo"
                title="Change profile photo"
                className="absolute -right-1 -bottom-1 flex h-10 w-10 items-center justify-center rounded-2xl border-[3px] border-[#241417] bg-gradient-to-br from-[#DC2626] to-[#991B1B] text-white shadow-lg shadow-red-950/40 transition-all duration-200 hover:scale-105 hover:from-[#EF4444] hover:to-[#DC2626] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Camera className="h-4 w-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleImageSelect}
                className="hidden"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-red-100 uppercase backdrop-blur">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {roleMeta.label} Account
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.12em] uppercase ring-1 backdrop-blur",
                    isActive
                      ? "bg-emerald-400/15 text-emerald-200 ring-emerald-400/30"
                      : "bg-rose-400/15 text-rose-200 ring-rose-400/30",
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      isActive ? "bg-emerald-300" : "bg-rose-300",
                    )}
                  />
                  {profile.status}
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-extrabold tracking-[-0.03em] break-words text-white sm:text-3xl">
                {profile.name}
              </h2>
              <p className="mt-1.5 flex items-center justify-center gap-2 text-sm text-zinc-300 sm:justify-start">
                <Mail className="h-4 w-4 shrink-0 text-red-300" />
                <span className="truncate">{profile.email}</span>
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={imageUploading}
                  className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 text-xs font-semibold text-white backdrop-blur transition-colors hover:border-white/25 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Camera className="h-3.5 w-3.5" />
                  {imageUploading ? "Uploading..." : "Change photo"}
                </button>
                {profile.image && !imageUploading && (
                  <button
                    type="button"
                    onClick={handleImageRemove}
                    disabled={imageUploading}
                    className="inline-flex h-9 items-center gap-2 rounded-xl border border-transparent px-3 text-xs font-semibold text-zinc-300 transition-colors hover:border-rose-300/20 hover:bg-rose-400/10 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-white/10 bg-white/10 p-5 shadow-inner shadow-black/20 backdrop-blur-xl xl:w-72">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-[10px] font-bold tracking-[0.16em] text-red-200 uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  Profile strength
                </p>
                <p className="mt-2 text-2xl font-extrabold tracking-tight text-white">{completeness}%</p>
              </div>
              <span
                className={cn(
                  "inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ring-1",
                  completeness === 100
                    ? "bg-emerald-400/15 text-emerald-200 ring-emerald-400/30"
                    : "bg-amber-400/15 text-amber-200 ring-amber-400/30",
                )}
              >
                {strengthLabel}
              </span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#f87171] via-[#ef4444] to-[#fca5a5] transition-all duration-500"
                style={{ width: `${completeness}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-zinc-300">
              {completeness === 100
                ? "Your profile is complete and ready."
                : "Finish all details to make your profile stand out."}
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-4">
          <section className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-[0_20px_50px_-36px_rgba(127,29,29,0.4)]">
            <div className="flex items-center gap-3 border-b border-border/70 px-5 py-4 sm:px-6">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                <BadgeCheck className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-white">
                  Profile Snapshot
                </h3>
                <p className="text-xs text-muted-foreground">A quick look at your account.</p>
              </div>
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#DC2626] via-[#C81E1E] to-[#991B1B] p-5 text-white shadow-[0_18px_36px_-20px_rgba(185,28,28,0.9)]">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(255,255,255,0.28),transparent_48%)]" />
                <Droplet className="pointer-events-none absolute -right-4 -bottom-5 h-28 w-28 fill-white opacity-15" />
                <div className="relative flex items-end justify-between gap-4">
                  <div>
                    <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-red-100 uppercase">
                      <Droplet className="h-3 w-3 fill-current" />
                      Blood Group
                    </p>
                    <p className="mt-2 text-4xl leading-none font-black tracking-[-0.04em]">
                      {profile.bloodGroup || "—"}
                    </p>
                  </div>
                  <span className="inline-flex rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[10px] font-bold tracking-[0.12em] uppercase backdrop-blur">
                    {profile.bloodGroup ? "Ready" : "Not set"}
                  </span>
                </div>
                <p className="relative mt-4 text-xs leading-relaxed text-red-50/90">
                  {profile.bloodGroup
                    ? "Your blood group is visible on your donor profile."
                    : "Add your blood group to help match requests faster."}
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-start gap-3 rounded-2xl px-1 py-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-[10px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                      Location
                    </p>
                    <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">
                      {locationLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl px-1 py-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-[10px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                      Account Type
                    </p>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">{roleMeta.label}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{roleMeta.blurb}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl px-1 py-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626] dark:bg-red-950/40 dark:text-red-300">
                    <BadgeCheck className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-[10px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                      Account Status
                    </p>
                    <div className="mt-1">
                      <StatusBadge status={profile.status} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden rounded-3xl border border-red-100/90 bg-gradient-to-br from-white via-[#FFF8F8] to-[#FEE2E2]/60 p-5 shadow-[0_18px_45px_-38px_rgba(127,29,29,0.4)] sm:p-6 dark:border-red-900/40 dark:from-card dark:via-card dark:to-red-950/20">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#DC2626] shadow-sm ring-1 ring-red-100 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Why keep it updated?</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  Accurate blood group and location details help volunteers connect donors and recipients
                  faster when every minute matters.
                </p>
              </div>
            </div>
          </section>
        </div>

        <section
          className={cn(
            "relative overflow-hidden rounded-3xl border bg-card shadow-[0_20px_50px_-34px_rgba(127,29,29,0.35)] transition-colors duration-300 xl:col-span-8",
            editing
              ? "border-red-200/90 dark:border-red-900/60"
              : "border-border/80",
          )}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#DC2626] via-rose-400 to-transparent opacity-80" />

          <div className="flex flex-col gap-4 border-b border-border/70 bg-gradient-to-r from-[#FFF8F8] via-card to-card px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 dark:from-red-950/15 dark:via-card dark:to-card">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#991B1B] text-white shadow-lg shadow-red-900/20">
                <UserIcon className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
                    Personal Information
                  </h3>
                  {editing && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-[#B91C1C] uppercase ring-1 ring-red-200/80 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#DC2626]" />
                      Editing
                    </span>
                  )}
                </div>
                <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
                  {editing
                    ? "Keep your details fresh so we can connect you with the right people."
                    : "Your personal details are shown below. Click Edit to make changes."}
                </p>
              </div>
            </div>

            {!editing ? (
              <Button
                size="lg"
                onClick={() => setEditing(true)}
                className="w-full gap-2 shadow-[0_10px_24px_-12px_rgba(185,28,28,0.8)] sm:w-auto"
              >
                <Pencil className="h-4 w-4" />
                Edit Profile
              </Button>
            ) : (
              <Button
                variant="outline"
                size="lg"
                onClick={handleCancel}
                disabled={saving}
                className="w-full gap-2 sm:w-auto"
              >
                <X className="h-4 w-4" />
                Cancel
              </Button>
            )}
          </div>

          <div className="p-6 sm:p-7">
            <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label
                  htmlFor="name"
                  className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase"
                >
                  Full Name
                </Label>
                <div className="relative">
                  <UserIcon
                    className={cn(
                      "pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 transition-colors",
                      iconTone,
                    )}
                  />
                  <Input
                    id="name"
                    value={values.name}
                    onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
                    disabled={!editing}
                    className="pl-10 disabled:cursor-default"
                    placeholder="Your full name"
                    autoComplete="name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor="email"
                    className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase"
                  >
                    Email Address
                  </Label>
                  <span className="text-[10px] font-semibold tracking-wide text-muted-foreground/80">
                    Read only
                  </span>
                </div>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground/80" />
                  <Input
                    id="email"
                    value={profile.email}
                    disabled
                    readOnly
                    className="bg-muted/50 pr-10 pl-10 text-muted-foreground"
                    autoComplete="email"
                  />
                  <LockKeyhole className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Email is used to sign in and cannot be changed.
                </p>
              </div>

              <div className="space-y-2">
                <Label
                  className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase"
                >
                  Blood Group
                </Label>
                <div className="relative">
                  <Droplet
                    className={cn(
                      "pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 transition-colors",
                      iconTone,
                    )}
                  />
                  <Select
                    value={values.bloodGroup}
                    onValueChange={(value) => {
                      if (value) setValues((v) => ({ ...v, bloodGroup: value }));
                    }}
                    disabled={!editing}
                  >
                    <SelectTrigger className="w-full pl-10 disabled:cursor-default">
                      <SelectValue placeholder="Select blood group" />
                    </SelectTrigger>
                    <SelectContent>
                      {BLOOD_GROUPS.map((bg) => (
                        <SelectItem key={bg} value={bg}>
                          {bg}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="district"
                  className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase"
                >
                  District
                </Label>
                <div className="relative">
                  <MapPin
                    className={cn(
                      "pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 transition-colors",
                      iconTone,
                    )}
                  />
                  <Input
                    id="district"
                    value={values.district}
                    onChange={(e) => setValues((v) => ({ ...v, district: e.target.value }))}
                    disabled={!editing}
                    className="pl-10 disabled:cursor-default"
                    placeholder="e.g. Dhaka"
                    autoComplete="address-level1"
                  />
                </div>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label
                  htmlFor="upazila"
                  className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase"
                >
                  Upazila
                </Label>
                <div className="relative">
                  <MapPinned
                    className={cn(
                      "pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 transition-colors",
                      iconTone,
                    )}
                  />
                  <Input
                    id="upazila"
                    value={values.upazila}
                    onChange={(e) => setValues((v) => ({ ...v, upazila: e.target.value }))}
                    disabled={!editing}
                    className="pl-10 disabled:cursor-default"
                    placeholder="e.g. Savar"
                    autoComplete="address-level2"
                  />
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Local area within your district where you can be reached.
                </p>
              </div>
            </div>

            {editing ? (
              <div className="mt-7 flex flex-col-reverse gap-4 rounded-2xl border border-red-100/90 bg-gradient-to-r from-[#FFF8F8] to-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-red-900/40 dark:from-red-950/15 dark:to-card">
                <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626] dark:text-red-300" />
                  Review your changes before saving. You can cancel at any time.
                </p>
                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={handleCancel}
                    disabled={saving}
                    className="w-full sm:w-auto sm:min-w-[96px]"
                  >
                    Cancel
                  </Button>
                  <Button
                    size="lg"
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full gap-2 shadow-[0_12px_26px_-14px_rgba(185,28,28,0.9)] sm:w-auto sm:min-w-[150px]"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-7 flex items-start gap-3 rounded-2xl border border-dashed border-border/80 bg-muted/25 px-4 py-3.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-card text-muted-foreground ring-1 ring-border/80">
                  <LockKeyhole className="h-3.5 w-3.5" />
                </div>
                <p className="pt-1 text-xs leading-relaxed text-muted-foreground">
                  Your profile details are only used to coordinate blood donations and keep your account
                  secure.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
