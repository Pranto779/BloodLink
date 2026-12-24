"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Save, Pencil, X, Mail, MapPin, Droplet, User as UserIcon, Camera, Trash2, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { updateProfile } from "@/services/profile.service";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const MAX_IMAGE_SIZE_MB = 5;
const AVATAR_DIMENSION = 512;

async function fileToAvatarDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Could not read this image"));
      image.src = objectUrl;
    });

    const scale = Math.min(1, AVATAR_DIMENSION / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not process this image");

    ctx.drawImage(img, 0, 0, width, height);

    const webp = canvas.toDataURL("image/webp", 0.85);
    if (webp.startsWith("data:image/webp")) return webp;

    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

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
      toast.error("Please choose an image file");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      toast.error(`Image must be smaller than ${MAX_IMAGE_SIZE_MB} MB`);
      return;
    }

    try {
      setImageUploading(true);
      const image = await fileToAvatarDataUrl(file);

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
      toast.success("Profile photo updated successfully");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update photo");
    } finally {
      setImageUploading(false);
    }
  };

  const handleImageRemove = async () => {
    try {
      setImageUploading(true);
      const res = await updateProfile({ image: null });
      const json = (await res.json()) as {
        user?: Partial<ProfileFormValues>;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Failed to remove photo");

      setProfile((current) => ({ ...current, image: null }));
      toast.success("Profile photo removed");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to remove photo");
    } finally {
      setImageUploading(false);
    }
  };

  const handleSave = async () => {
    if (!values.name.trim()) {
      toast.error("Name is required");
      return;
    }
    if (!values.bloodGroup) {
      toast.error("Blood group is required");
      return;
    }
    if (!values.district.trim()) {
      toast.error("District is required");
      return;
    }
    if (!values.upazila.trim()) {
      toast.error("Upazila is required");
      return;
    }

    try {
      setSaving(true);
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
      toast.success("Profile updated successfully");
      // Sync server-rendered data (e.g. the sidebar and header) without a reload.
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <Card className="border-gray-200/80 shadow-sm xl:col-span-1">
        <CardContent className="p-6">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <Avatar className="h-24 w-24 border-4 border-red-50">
                <AvatarImage src={profile.image ?? undefined} alt={profile.name} />
                <AvatarFallback className="bg-red-50 text-2xl font-bold text-red-700">{initial}</AvatarFallback>
              </Avatar>
              {imageUploading && (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-white">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={imageUploading}
                aria-label="Change profile photo"
                title="Change profile photo"
                className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-red-600 text-white shadow-sm transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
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
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={imageUploading}
                className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-60"
              >
                {imageUploading ? "Uploading..." : "Change Photo"}
              </button>
              {profile.image && !imageUploading && (
                <>
                  <span className="text-xs text-gray-300">|</span>
                  <button
                    type="button"
                    onClick={handleImageRemove}
                    disabled={imageUploading}
                    className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-red-600 disabled:opacity-60"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove
                  </button>
                </>
              )}
            </div>
            <h2 className="mt-4 text-xl font-semibold text-gray-900">{profile.name}</h2>
            <p className="mt-1 text-sm text-gray-500">{profile.email}</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold capitalize text-red-700 ring-1 ring-inset ring-red-100">
                {profile.role}
              </span>
              <StatusBadge status={profile.status} />
            </div>

            <div className="mt-6 w-full space-y-3 border-t border-gray-100 pt-5 text-left">
              <div className="flex items-center gap-3 text-sm">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
                  <Droplet className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Blood Group</p>
                  <p className="font-medium text-gray-900">{profile.bloodGroup || "Not set"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">Location</p>
                  <p className="font-medium text-gray-900">
                    {[profile.upazila, profile.district].filter(Boolean).join(", ") || "Not set"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-gray-200/80 shadow-sm xl:col-span-2">
        <CardHeader className="flex flex-col gap-4 border-b border-gray-100 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-gray-900">Personal Information</CardTitle>
            <p className="mt-1 text-sm text-gray-500">
              {editing ? "Update your profile details below. Email cannot be changed." : "Your profile details are shown below. Click Edit to make changes."}
            </p>
          </div>
          {!editing ? (
            <Button onClick={() => setEditing(true)} className="bg-red-600 hover:bg-red-700">
              <Pencil className="mr-2 h-4 w-4" />
              Edit Profile
            </Button>
          ) : (
            <Button variant="outline" onClick={handleCancel} disabled={saving}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
          )}
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-700">Full Name</Label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  id="name"
                  value={values.name}
                  onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
                  disabled={!editing}
                  className="pl-9"
                  placeholder="Your full name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-700">Email Address</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  id="email"
                  value={profile.email}
                  disabled
                  readOnly
                  className="bg-gray-50 pl-9 text-gray-500"
                />
              </div>
              <p className="text-xs text-gray-500">Email is read-only and cannot be changed.</p>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-700">Blood Group</Label>
              <Select
                value={values.bloodGroup}
                onValueChange={(value) => { if (value) setValues((v) => ({ ...v, bloodGroup: value })); }}
                disabled={!editing}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select blood group" />
                </SelectTrigger>
                <SelectContent>
                  {BLOOD_GROUPS.map((bg) => (
                    <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="district" className="text-gray-700">District</Label>
              <Input
                id="district"
                value={values.district}
                onChange={(e) => setValues((v) => ({ ...v, district: e.target.value }))}
                disabled={!editing}
                placeholder="e.g. Dhaka"
              />
            </div>

            <div className="space-y-2 sm:col-span-2 sm:max-w-[calc(50%-0.625rem)]">
              <Label htmlFor="upazila" className="text-gray-700">Upazila</Label>
              <Input
                id="upazila"
                value={values.upazila}
                onChange={(e) => setValues((v) => ({ ...v, upazila: e.target.value }))}
                disabled={!editing}
                placeholder="e.g. Savar"
              />
            </div>
          </div>

          {editing && (
            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={handleCancel} disabled={saving}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving} className="bg-red-600 hover:bg-red-700">
                <Save className="mr-2 h-4 w-4" />
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

