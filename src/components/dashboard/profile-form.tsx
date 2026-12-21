"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Save, Pencil, X, Mail, MapPin, Droplet, User as UserIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge } from "@/components/dashboard/status-badge";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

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
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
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
            <Avatar className="h-24 w-24 border-4 border-red-50">
              <AvatarImage src={profile.image ?? undefined} alt={profile.name} />
              <AvatarFallback className="bg-red-50 text-2xl font-bold text-red-700">{initial}</AvatarFallback>
            </Avatar>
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

