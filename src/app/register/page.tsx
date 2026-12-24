"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import type { District, Upazila } from "@/lib/bd-locations";
import { toast } from "sonner";
import {
  getRegistrationDistricts,
  getRegistrationUpazilas,
} from "@/services/locations.service";
import { uploadImage } from "@/services/upload.service";

import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Droplet,
  MapPin,
  UserPlus,
  ArrowRight,
  Heart,
  ShieldCheck,
  Camera,
  CheckCircle2,
  Trash2,
  Loader2,
} from "lucide-react";

// ================= INTERFACES =================

interface RegisterFormData {
  name: string;
  email: string;
  avatar: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  password: string;
  confirmPassword: string;
}

// ================= CONSTANTS =================

const bloodGroups = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

const initialForm: RegisterFormData = {
  name: "",
  email: "",
  avatar: "",
  bloodGroup: "",
  district: "",
  upazila: "",
  password: "",
  confirmPassword: "",
};

const bloodDrops = [
  { left: "3%", delay: "0s", duration: "9s", size: 42 },
  { left: "12%", delay: "3s", duration: "12s", size: 28 },
  { left: "22%", delay: "1s", duration: "10s", size: 36 },
  { left: "33%", delay: "5s", duration: "13s", size: 24 },
  { left: "44%", delay: "2s", duration: "11s", size: 48 },
  { left: "55%", delay: "6s", duration: "14s", size: 30 },
  { left: "66%", delay: "1.5s", duration: "10s", size: 40 },
  { left: "76%", delay: "4s", duration: "12s", size: 26 },
  { left: "86%", delay: "2.5s", duration: "11s", size: 44 },
  { left: "95%", delay: "7s", duration: "13s", size: 32 },
];

// ================= REGISTER PAGE =================

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] =
    useState<RegisterFormData>(initialForm);

  const [districts, setDistricts] = useState<District[]>([]);
  const [upazilas, setUpazilas] = useState<Upazila[]>([]);

  const [loadingLocations, setLoadingLocations] = useState(true);
  const [locationError, setLocationError] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // ================= LOAD LOCATIONS =================

  useEffect(() => {
    let isMounted = true;

    const loadLocations = async () => {
      try {
        setLoadingLocations(true);
        setLocationError("");

        const [districtResponse, upazilaResponse] = await Promise.all([
          getRegistrationDistricts(),
          getRegistrationUpazilas(),
        ]);

        if (!districtResponse.ok || !upazilaResponse.ok) {
          throw new Error("Unable to load location data.");
        }

        const [districtJson, upazilaJson] = await Promise.all([
          districtResponse.json() as Promise<{ districts?: District[] }>,
          upazilaResponse.json() as Promise<{ upazilas?: Upazila[] }>,
        ]);

        const districtList = Array.isArray(districtJson.districts)
          ? districtJson.districts
          : [];
        const upazilaList = Array.isArray(upazilaJson.upazilas)
          ? upazilaJson.upazilas
          : [];

        if (!districtList.length || !upazilaList.length) {
          throw new Error("Location dataset format is invalid.");
        }

        if (isMounted) {
          setDistricts(districtList);
          setUpazilas(upazilaList);
        }
      } catch (err) {
        console.error("Location loading error:", err);

        if (isMounted) {
          const message =
            "Location data could not be loaded. Please refresh the page.";

          setLocationError(message);

          toast.error("Location Loading Failed", {
            description: message,
          });
        }
      } finally {
        if (isMounted) {
          setLoadingLocations(false);
        }
      }
    };

    loadLocations();

    return () => {
      isMounted = false;
    };
  }, []);

  // ================= FILTER UPAZILAS =================

  const filteredUpazilas = useMemo(() => {
    if (!formData.district) return [];

    return upazilas
      .filter((item) => item.district_id === formData.district)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [formData.district, upazilas]);

  // ================= PASSWORD VALIDATION =================

  const passwordChecks = [
    {
      label: "At least 8 characters",
      valid: formData.password.length >= 8,
    },
    {
      label: "One uppercase letter (A-Z)",
      valid: /[A-Z]/.test(formData.password),
    },
    {
      label: "One lowercase letter (a-z)",
      valid: /[a-z]/.test(formData.password),
    },
    {
      label: "One number (0-9)",
      valid: /[0-9]/.test(formData.password),
    },
    {
      label: "One special character (!@#$...)",
      valid: /[^A-Za-z0-9]/.test(formData.password),
    },
  ];

  const isPasswordValid = passwordChecks.every(
    (check) => check.valid
  );

  const isConfirmPasswordValid =
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword;

  // ================= HANDLE CHANGE =================

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "district" ? { upazila: "" } : {}),
    }));

    setError("");
    setSuccess("");
  };

  // ================= AVATAR UPLOAD (IMGBB) =================

  const handleAvatarChange = async (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      const message = "Please choose an image file.";
      setError(message);
      toast.error("Invalid File", { description: message });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      const message = "Avatar image must be smaller than 5 MB.";
      setError(message);
      toast.error("Image Too Large", { description: message });
      return;
    }

    setAvatarUploading(true);
    setError("");
    setSuccess("");

    const toastId = toast.loading("Uploading avatar image...");

    try {
      const url = await uploadImage(file);

      setFormData((prev) => ({ ...prev, avatar: url }));

      toast.dismiss(toastId);
      toast.success("Avatar uploaded successfully");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to upload avatar.";

      setError(message);
      toast.dismiss(toastId);
      toast.error("Upload Failed", { description: message });
    } finally {
      setAvatarUploading(false);
    }
  };

  // ================= VALIDATION =================

  const validateForm = (): string | null => {
    if (!formData.name.trim()) {
      return "Please enter your full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      return "Please enter a valid email address.";
    }

    if (
      formData.avatar &&
      !/^https?:\/\/.+/i.test(formData.avatar)
    ) {
      return "Please upload a valid avatar image.";
    }

    if (!formData.bloodGroup) {
      return "Please select your blood group.";
    }

    if (!formData.district) {
      return "Please select your district.";
    }

    if (!formData.upazila) {
      return "Please select your upazila.";
    }

    if (!isPasswordValid) {
      return "Please fulfill all password requirements.";
    }

    if (!isConfirmPasswordValid) {
      return "Passwords do not match.";
    }

    return null;
  };

  // ================= REGISTRATION =================

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    if (avatarUploading) {
      const message = "Please wait for the avatar upload to finish.";
      setError(message);
      toast.error("Upload In Progress", { description: message });
      return;
    }

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);

      toast.error("Validation Failed", {
        description: validationError,
      });

      return;
    }

    const selectedDistrict = districts.find(
      (item) => item.id === formData.district
    );

    const selectedUpazila = filteredUpazilas.find(
      (item) => item.id === formData.upazila
    );

    if (!selectedDistrict || !selectedUpazila) {
      const message = "Please select a valid district and upazila.";

      setError(message);

      toast.error("Invalid Location", {
        description: message,
      });

      return;
    }

    setIsSubmitting(true);

    const toastId = toast.loading(
      "Creating your BloodLink account..."
    );

    try {
      const { data, error: signUpError } =
        await authClient.signUp.email({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          image: formData.avatar.trim() || undefined,

          // Additional user fields
          bloodGroup: formData.bloodGroup,

          district: selectedDistrict.name,
          districtId: selectedDistrict.id,

          upazila: selectedUpazila.name,
          upazilaId: selectedUpazila.id,

          callbackURL: "/dashboard",
        });

      if (signUpError) {
        const message =
          signUpError.message ||
          "Registration failed. Please try again.";

        setError(message);

        toast.dismiss(toastId);

        toast.error("Registration Failed", {
          description: message,
        });

        return;
      }

      if (!data) {
        const message =
          "Account creation failed. Please try again.";

        setError(message);

        toast.dismiss(toastId);

        toast.error("Registration Failed", {
          description: message,
        });

        return;
      }

      setSuccess(
        "Your BloodLink account has been created successfully!"
      );

      toast.dismiss(toastId);

      toast.success("Welcome to BloodLink! ❤️", {
        description: "Your account has been created successfully.",
        duration: 4000,
      });

      setFormData(initialForm);

      setShowPassword(false);
      setShowConfirmPassword(false);

      setTimeout(() => {
        router.replace("/dashboard");
        router.refresh();
      }, 1500);
    } catch (err) {
      console.error("Better Auth registration error:", err);

      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";

      setError(message);

      toast.dismiss(toastId);

      toast.error("Something Went Wrong", {
        description: message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ================= STYLES =================

  const inputClass =
    "w-full rounded-xl border border-[#333333] bg-[#222222] py-3.5 pl-11 pr-4 text-sm text-gray-200 outline-none transition placeholder:text-gray-600 hover:border-[#555555] focus:border-red-600 focus:ring-4 focus:ring-red-600/10";

  const selectClass =
    "w-full appearance-none rounded-xl border border-[#333333] bg-[#222222] px-4 py-3.5 text-sm text-gray-200 outline-none transition focus:border-red-600 focus:ring-4 focus:ring-red-600/10 disabled:cursor-not-allowed disabled:opacity-50";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-300";

  // ================= UI =================

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#090909] px-4 py-10 sm:px-6 lg:py-16">

      {/* BLOOD DROP ANIMATION */}

      <div
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
        aria-hidden="true"
      >
        {bloodDrops.map((drop, index) => (
          <div
            key={index}
            className="blood-drop absolute -top-20 text-red-600"
            style={{
              left: drop.left,
              animationDelay: drop.delay,
              animationDuration: drop.duration,
            }}
          >
            <Droplet
              size={drop.size}
              fill="currentColor"
              strokeWidth={1.5}
              className="blood-drop-icon"
            />
          </div>
        ))}
      </div>

      {/* BACKGROUND */}

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-red-600/10 blur-[120px]" />

        <div className="absolute -right-40 bottom-10 h-96 w-96 rounded-full bg-red-700/10 blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)",
            backgroundSize: "45px 45px",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-[#292929] bg-[#151515] shadow-2xl shadow-black/60 lg:grid-cols-5">

        {/* LEFT BRANDING PANEL */}

        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-red-950 via-red-800 to-red-600 p-10 text-white lg:col-span-2 lg:flex">

          <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full border-[50px] border-white/10" />

          <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full border-[45px] border-white/10" />

          <div className="relative z-10">

            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 shadow-lg backdrop-blur-sm">
                <Droplet size={29} fill="currentColor" />
              </div>

              <span className="text-2xl font-black tracking-tight">
                Blood<span className="text-red-200">Link</span>
              </span>
            </Link>

            <div className="mt-24">

              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur-sm">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" />

                <span className="text-xs font-bold uppercase tracking-widest text-white">
                  Be someone&apos;s hero
                </span>
              </div>

              <h2 className="mt-7 text-4xl font-black leading-tight tracking-tight">
                Give Blood.
                <br />
                <span className="text-red-200">
                  Save Lives.
                </span>
              </h2>

              <p className="mt-6 text-sm leading-7 text-red-100">
                Every drop counts. Join our growing community of blood
                donors and help connect those in need with lifesaving donors.
              </p>
            </div>

            <div className="mt-12 space-y-6">

              {[
                "Connect with people who need blood",
                "Manage your donation history",
                "Make a real difference in someone's life",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">

                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white">
                    <CheckCircle2 size={18} />
                  </div>

                  <span className="text-sm font-medium text-white">
                    {item}
                  </span>

                </div>
              ))}

            </div>
          </div>

          <div className="relative z-10 border-t border-white/20 pt-6">

            <div className="flex items-center gap-2 text-sm text-red-100">
              <ShieldCheck size={18} />
              Together, we can save lives.
            </div>

            <p className="mt-4 text-xs text-red-200/70">
              © 2026 BloodLink. All rights reserved.
            </p>

          </div>
        </aside>

        {/* REGISTRATION FORM */}

        <section className="p-6 sm:p-10 lg:col-span-3 lg:p-12">

          {/* MOBILE LOGO */}

          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 lg:hidden"
          >
            <Droplet
              size={25}
              fill="currentColor"
              className="text-red-600"
            />

            <span className="text-xl font-black text-gray-200">
              Blood<span className="text-red-500">Link</span>
            </span>
          </Link>

          {/* HEADING */}

          <div className="mb-9">

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-red-600/20 bg-red-600/10 text-red-500">
              <UserPlus size={25} />
            </div>

            <p className="mb-2 text-xs font-bold uppercase tracking-[3px] text-red-500">
              Join Our Community
            </p>

            <h1 className="text-3xl font-black tracking-tight text-gray-100 sm:text-4xl">
              Create Account
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Create your account and become a part of something meaningful.
            </p>

          </div>

          <form onSubmit={handleSubmit} className="space-y-7">

            {/* PERSONAL INFORMATION */}

            <div>

              <div className="mb-5 flex items-center gap-3">
                <span className="h-6 w-1 rounded-full bg-red-600" />

                <h3 className="text-sm font-extrabold uppercase tracking-wider text-gray-200">
                  Personal Information
                </h3>
              </div>

              <div className="space-y-4">

                {/* NAME */}

                <div>
                  <label className={labelClass}>
                    Full Name <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <User
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* EMAIL */}

                <div>
                  <label className={labelClass}>
                    Email Address <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="example@email.com"
                      autoComplete="email"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* AVATAR */}

                <div>
                  <label className={labelClass}>
                    Avatar Image
                  </label>

                  <div className="flex items-center gap-4 rounded-xl border border-[#333333] bg-[#222222] p-4">
                    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#444444] bg-[#2b2b2b]">
                      {formData.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={formData.avatar}
                          alt="Avatar preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Camera size={24} className="text-gray-500" />
                      )}

                      {avatarUploading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
                          <Loader2 size={20} className="animate-spin" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-gray-200">
                        {avatarUploading
                          ? "Uploading..."
                          : formData.avatar
                            ? "Image uploaded"
                            : "No image selected"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        PNG, JPG, WebP or GIF. Max 5 MB.
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => avatarInputRef.current?.click()}
                          disabled={avatarUploading}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {formData.avatar ? "Change Image" : "Upload Image"}
                        </button>

                        {formData.avatar && !avatarUploading && (
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                avatar: "",
                              }))
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-gray-400 transition hover:text-red-500"
                          >
                            <Trash2 size={13} />
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* BLOOD & LOCATION */}

            <div>

              <div className="mb-5 flex items-center gap-3">
                <span className="h-6 w-1 rounded-full bg-red-600" />

                <h3 className="text-sm font-extrabold uppercase tracking-wider text-gray-200">
                  Blood & Location
                </h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">

                {/* BLOOD GROUP */}

                <div>
                  <label className={labelClass}>
                    Blood Group <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Droplet
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500"
                    />

                    <select
                      name="bloodGroup"
                      value={formData.bloodGroup}
                      onChange={handleChange}
                      className={`${selectClass} pl-11`}
                    >
                      <option value="">
                        Select group
                      </option>

                      {bloodGroups.map((group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* DISTRICT */}

                <div>
                  <label className={labelClass}>
                    District <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <MapPin
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <select
                      name="district"
                      value={formData.district}
                      onChange={handleChange}
                      disabled={loadingLocations || !!locationError}
                      className={`${selectClass} pl-11`}
                    >
                      <option value="">
                        {loadingLocations
                          ? "Loading districts..."
                          : "Select district"}
                      </option>

                      {districts.map((district) => (
                        <option key={district.id} value={district.id}>
                          {district.name}
                          {district.bn_name
                            ? ` (${district.bn_name})`
                            : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* UPAZILA */}

                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Upazila <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <MapPin
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <select
                      name="upazila"
                      value={formData.upazila}
                      onChange={handleChange}
                      disabled={!formData.district || loadingLocations}
                      className={`${selectClass} pl-11`}
                    >
                      <option value="">
                        {!formData.district
                          ? "Select district first"
                          : filteredUpazilas.length
                            ? "Select upazila"
                            : "No upazila found"}
                      </option>

                      {filteredUpazilas.map((upazila) => (
                        <option key={upazila.id} value={upazila.id}>
                          {upazila.name}
                          {upazila.bn_name
                            ? ` (${upazila.bn_name})`
                            : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

              </div>

              {loadingLocations && (
                <p className="mt-3 text-xs text-gray-500">
                  Loading Bangladesh location data...
                </p>
              )}

              {locationError && (
                <p className="mt-3 text-xs text-red-400">
                  {locationError}
                </p>
              )}

              {!loadingLocations && !locationError && (
                <p className="mt-3 text-xs text-gray-600">
                  {districts.length} districts and {upazilas.length} upazilas loaded.
                </p>
              )}

            </div>

            {/* SECURITY INFORMATION */}

            <div>

              <div className="mb-5 flex items-center gap-3">
                <span className="h-6 w-1 rounded-full bg-red-600" />

                <h3 className="text-sm font-extrabold uppercase tracking-wider text-gray-200">
                  Security Information
                </h3>
              </div>

              <div className="space-y-4">

                {/* PASSWORD */}

                <div>
                  <label className={labelClass}>
                    Password <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Lock
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create a strong password"
                      autoComplete="new-password"
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-red-500"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>

                  {/* LIVE PASSWORD VALIDATION */}

                  <div className="mt-4 rounded-xl border border-[#333333] bg-[#1b1b1b] p-4">

                    <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                      Password Requirements
                    </p>

                    <div className="space-y-2">

                      {passwordChecks.map((check) => (
                        <div
                          key={check.label}
                          className="flex items-center gap-2 text-xs"
                        >
                          <CheckCircle2
                            size={15}
                            className={
                              check.valid
                                ? "text-green-500"
                                : "text-gray-600"
                            }
                          />

                          <span
                            className={
                              check.valid
                                ? "text-green-400"
                                : "text-gray-500"
                            }
                          >
                            {check.label}
                          </span>
                        </div>
                      ))}

                    </div>

                    {formData.password.length > 0 && (
                      <div className="mt-3 border-t border-[#333333] pt-3">
                        <p
                          className={`text-xs font-semibold ${
                            isPasswordValid
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {isPasswordValid
                            ? "✓ Your password is strong!"
                            : "Please complete all requirements."}
                        </p>
                      </div>
                    )}

                  </div>
                </div>

                {/* CONFIRM PASSWORD */}

                <div>
                  <label className={labelClass}>
                    Confirm Password <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Lock
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-red-500"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>

                  {formData.confirmPassword.length > 0 && (
                    <div className="mt-3 flex items-center gap-2">

                      <CheckCircle2
                        size={16}
                        className={
                          isConfirmPasswordValid
                            ? "text-green-500"
                            : "text-red-500"
                        }
                      />

                      <span
                        className={`text-xs font-semibold ${
                          isConfirmPasswordValid
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {isConfirmPasswordValid
                          ? "Passwords match!"
                          : "Passwords do not match!"}
                      </span>

                    </div>
                  )}

                </div>

              </div>
            </div>

            {/* INLINE ERROR */}

            {error && (
              <div className="rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-sm font-semibold text-red-400">
                {error}
              </div>
            )}

            {/* INLINE SUCCESS */}

            {success && (
              <div className="rounded-xl border border-green-900 bg-green-950/30 px-4 py-3 text-sm font-semibold text-green-400">
                {success}
              </div>
            )}

            {/* SUBMIT BUTTON */}

            <button
              type="submit"
              disabled={
                loadingLocations ||
                !!locationError ||
                isSubmitting
              }
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-red-600 py-4 text-sm font-extrabold text-gray-100 shadow-lg shadow-red-950/40 transition hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-xl hover:shadow-red-950/50 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Heart size={18} fill="currentColor" />

              {isSubmitting
                ? "Creating Account..."
                : "Create My Account"}

              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>

            {/* LOGIN LINK */}

            <p className="text-center text-sm text-gray-500">
              Already have an account?{" "}

              <Link
                href="/login"
                className="font-extrabold text-red-500 transition hover:text-red-400"
              >
                Login here
              </Link>
            </p>

            <p className="text-center text-xs leading-6 text-gray-600">
              Your information is protected and will only be used for blood
              donation activities.
            </p>

          </form>
        </section>
      </div>

      {/* ANIMATION STYLES */}

      <style>{`
        .blood-drop {
          opacity: 0;
          animation-name: bloodFall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          will-change: transform, opacity;
        }

        .blood-drop-icon {
          filter:
            drop-shadow(0 0 8px rgba(220, 38, 38, 0.8))
            drop-shadow(0 0 18px rgba(220, 38, 38, 0.45));
        }

        @keyframes bloodFall {
          0% {
            transform: translate3d(0, -10vh, 0) rotate(-15deg) scale(0.7);
            opacity: 0;
          }

          10% {
            opacity: 0.85;
          }

          50% {
            transform: translate3d(35px, 50vh, 0) rotate(120deg) scale(1);
            opacity: 0.7;
          }

          85% {
            opacity: 0.65;
          }

          100% {
            transform: translate3d(-25px, 115vh, 0) rotate(300deg) scale(0.8);
            opacity: 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .blood-drop {
            animation: none;
            display: none;
          }
        }
      `}</style>

    </main>
  );
}