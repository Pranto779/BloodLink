"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Droplet,
  Heart,
  ArrowRight,
  ShieldCheck,
  UserRound,
  CheckCircle2,
  Loader2,
} from "lucide-react";

import { signIn } from "@/lib/auth-client";
import { toast } from "sonner";

function getSafeCallbackUrl(): string {
  const fallback = "/dashboard";

  if (typeof window === "undefined") return fallback;

  const raw = new URLSearchParams(window.location.search).get("callbackUrl");

  if (!raw) return fallback;

  try {
    const url = new URL(raw, window.location.origin);

    if (url.origin !== window.location.origin) return fallback;
    if (url.pathname === "/login" || url.pathname === "/register") {
      return fallback;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

export default function LoginPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Input Change
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
    setSuccess("");
  };

  // Login Submit
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isLoading) return;

    setError("");
    setSuccess("");

    // Email Validation
    if (!formData.email.trim()) {
      const message = "Please enter your email address.";

      setError(message);

      toast.error("Email Required", {
        description: message,
      });

      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      const message = "Please enter a valid email address.";

      setError(message);

      toast.error("Invalid Email", {
        description: message,
      });

      return;
    }

    // Password Validation
    if (!formData.password) {
      const message = "Please enter your password.";

      setError(message);

      toast.error("Password Required", {
        description: message,
      });

      return;
    }

    const loadingToast = toast.loading("Signing in to your account...");
    const callbackUrl = getSafeCallbackUrl();

    try {
      setIsLoading(true);

      const { data, error: authError } = await signIn.email({
        email: formData.email.trim(),
        password: formData.password,
        rememberMe,
        callbackURL: callbackUrl,
      });

      if (authError) {
        const message =
          authError.message ||
          "Invalid email or password. Please try again.";

        setError(message);

        toast.dismiss(loadingToast);

        toast.error("Login Failed", {
          description: message,
        });

        return;
      }

      console.log("Login Successful:", data);

      setSuccess("Login successful! Redirecting...");

      toast.dismiss(loadingToast);

      toast.success("Login Successful!", {
        description: "Welcome back to BloodLink.",
      });

      router.push(callbackUrl);
      router.refresh();
    } catch (err) {
      console.error("Login Error:", err);

      const message = "Something went wrong. Please try again.";

      setError(message);

      toast.dismiss(loadingToast);

      toast.error("Something Went Wrong", {
        description: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "h-12 w-full rounded-xl border border-input bg-white py-3 pr-12 pl-11 text-sm font-medium text-zinc-900 shadow-xs outline-none transition-all placeholder:text-zinc-400 hover:border-red-200 focus:border-[#DC2626] focus:ring-3 focus:ring-red-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-red-900";

  return (
    <main className="relative flex min-h-[calc(100vh-72px)] flex-1 items-center justify-center overflow-hidden bg-[#FFF8F8] px-4 py-10 sm:px-6 lg:py-16 dark:bg-[#18181B]">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="brand-grid absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)] dark:opacity-25" />
        <div className="absolute top-10 -left-40 h-96 w-96 rounded-full bg-red-200/35 blur-[120px] dark:bg-red-900/15" />
        <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-rose-200/35 blur-[120px] dark:bg-rose-900/15" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border bg-white shadow-2xl shadow-zinc-950/10 lg:grid-cols-[1.02fr_0.98fr] dark:bg-card">
        {/* Left Side */}
        <section className="relative hidden min-h-[660px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#18181B] via-[#1F1517] to-[#3A1216] p-10 text-white lg:flex">
          <div className="brand-grid pointer-events-none absolute inset-0 opacity-20" />
          <div className="pointer-events-none absolute -top-28 -right-24 h-72 w-72 rounded-full border-[46px] border-red-500/10" />
          <div className="pointer-events-none absolute -bottom-28 -left-24 h-72 w-72 rounded-full border-[46px] border-red-500/10" />
          <div className="pointer-events-none absolute top-1/3 -right-16 h-64 w-64 rounded-full bg-red-600/15 blur-3xl" />

          <div className="relative z-10">
            {/* Desktop Logo */}
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#B91C1C] shadow-lg shadow-red-950/50">
                <Droplet size={24} fill="currentColor" className="text-white" />
              </div>

              <span className="text-2xl font-extrabold tracking-tight text-white">
                Blood<span className="text-red-400">Link</span>
              </span>
            </Link>

            {/* Hero */}
            <div className="mt-20">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-red-400" />

                <span className="text-[10px] font-bold tracking-[0.18em] text-red-200 uppercase">
                  Welcome Back
                </span>
              </div>

              <h1 className="mt-7 text-[42px] leading-[1.12] font-extrabold tracking-[-0.03em] text-white">
                Save Lives.
                <br />
                <span className="bg-gradient-to-r from-red-400 to-rose-300 bg-clip-text text-transparent">
                  Share Blood.
                </span>
              </h1>

              <p className="mt-5 max-w-sm text-sm leading-7 text-zinc-400">
                Welcome back to BloodLink. Sign in to connect with donors,
                manage your donation requests, and make a difference.
              </p>
            </div>

            {/* Features */}
            <div className="mt-12 space-y-4">
              {[
                "Connect with blood donors",
                "Manage your donation requests",
                "Help people in emergency situations",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-400/20 bg-red-500/15 text-red-300">
                    <CheckCircle2 size={16} />
                  </div>

                  <span className="text-sm font-medium text-zinc-300">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 border-t border-white/10 pt-6">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
              <ShieldCheck size={17} className="text-red-400" />
              Your contribution can save someone&apos;s life.
            </div>

            <p className="mt-3 text-[11px] text-zinc-500">
              © 2026 BloodLink. All rights reserved.
            </p>
          </div>
        </section>

        {/* Right Login Section */}
        <section className="flex items-center justify-center p-6 sm:p-10 lg:p-14">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2.5 lg:hidden"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#DC2626] to-[#B91C1C] text-white shadow-md shadow-red-600/20">
                <Droplet size={21} fill="currentColor" />
              </div>

              <span className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Blood<span className="text-[#DC2626]">Link</span>
              </span>
            </Link>

            {/* Heading */}
            <div className="mb-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626] ring-1 ring-red-200/70 dark:bg-red-950/40 dark:text-red-300 dark:ring-red-900/60">
                <UserRound size={23} />
              </div>

              <p className="mb-2 text-[11px] font-bold tracking-[0.18em] text-[#DC2626] uppercase">
                Welcome Back
              </p>

              <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-[34px] dark:text-white">
                Login to Account
              </h2>

              <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
                Enter your credentials to access your account.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label className="mb-2 block text-[13px] font-semibold text-zinc-700 dark:text-zinc-200">
                  Email Address <span className="text-[#DC2626]">*</span>
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-400"
                  />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    autoComplete="email"
                    disabled={isLoading}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-[13px] font-semibold text-zinc-700 dark:text-zinc-200">
                    Password <span className="text-[#DC2626]">*</span>
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-[#DC2626] transition hover:text-[#B91C1C] dark:text-red-400"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-400"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    disabled={isLoading}
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-1/2 right-3.5 -translate-y-1/2 text-zinc-400 transition hover:text-[#DC2626]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 cursor-pointer rounded accent-[#DC2626]"
                  />

                  <span className="text-sm text-zinc-600 dark:text-zinc-300">
                    Remember me
                  </span>
                </label>

                <span className="flex items-center gap-1 text-[11px] font-medium text-zinc-500">
                  <ShieldCheck size={14} className="text-[#16A34A]" />
                  Secure Login
                </span>
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                  {error}
                </div>
              )}

              {/* Success */}
              {success && (
                <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700 dark:border-green-900/60 dark:bg-green-950/30 dark:text-green-300">
                  {success}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="group flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] text-sm font-bold text-white shadow-lg shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-600/25 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Logging in...
                  </>
                ) : (
                  <>
                    Login to Account
                    <ArrowRight
                      size={18}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>

              {/* Register */}
              <div className="border-t border-border pt-6 text-center">
                <p className="text-sm text-muted-foreground">
                  Don&apos;t have an account?
                </p>

                <Link
                  href="/register"
                  className="mt-3.5 inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/60 px-5 py-2.5 text-sm font-bold text-[#B91C1C] transition-all hover:border-[#DC2626] hover:bg-[#DC2626] hover:text-white dark:border-red-900/70 dark:bg-red-950/25 dark:text-red-300 dark:hover:bg-[#DC2626] dark:hover:text-white"
                >
                  <Heart size={15} />
                  Create New Account
                </Link>
              </div>
            </form>

            <p className="mt-8 text-center text-xs leading-6 text-muted-foreground">
              Together, we can make a difference.
              <br />
              <span className="font-semibold text-[#DC2626]">
                BloodLink Community
              </span>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
