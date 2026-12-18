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

    try {
      setIsLoading(true);

      const { data, error: authError } = await signIn.email({
        email: formData.email.trim(),
        password: formData.password,
        rememberMe,
        callbackURL: "/dashboard",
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

      setSuccess("Login successful! Redirecting to dashboard...");

      toast.dismiss(loadingToast);

      toast.success("Login Successful!", {
        description:
          "Welcome back to BloodLink. Redirecting to dashboard...",
      });

      router.push("/dashboard");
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
    "w-full rounded-xl border border-[#333333] bg-[#222222] py-3.5 pl-12 pr-12 text-sm text-gray-200 outline-none transition placeholder:text-gray-600 focus:border-red-600 focus:ring-2 focus:ring-red-600/20";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090909] px-4 py-12 sm:px-6">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-red-700/10 blur-[130px]" />

        <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-red-600/10 blur-[130px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)",
            backgroundSize: "45px 45px",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl overflow-hidden rounded-3xl border border-[#292929] bg-[#151515] shadow-2xl shadow-black/60 lg:grid-cols-2">
        {/* Left Side */}
        <section className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden bg-[#101010] p-10 lg:flex">
          <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full border-[50px] border-red-600/10" />

          <div className="absolute -bottom-28 -left-28 h-80 w-80 rounded-full border-[50px] border-red-600/10" />

          <div className="relative z-10">
            {/* Desktop Logo */}
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-600 shadow-lg shadow-red-900/40">
                <Droplet
                  size={28}
                  fill="currentColor"
                  className="text-white"
                />
              </div>

              <span className="text-2xl font-black tracking-tight text-gray-100">
                Blood<span className="text-red-500">Link</span>
              </span>
            </Link>

            {/* Hero */}
            <div className="mt-24">
              <div className="inline-flex items-center gap-2 rounded-full border border-red-600/30 bg-red-600/10 px-4 py-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />

                <span className="text-xs font-bold uppercase tracking-widest text-red-400">
                  Welcome Back
                </span>
              </div>

              <h1 className="mt-8 text-5xl font-black leading-tight tracking-tight text-gray-100">
                Save Lives.
                <br />
                <span className="text-red-600">Share Blood.</span>
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-7 text-gray-500">
                Welcome back to BloodLink. Sign in to connect with donors,
                manage your donation requests, and make a difference.
              </p>
            </div>

            {/* Features */}
            <div className="mt-14 space-y-6">
              {[
                "Connect with blood donors",
                "Manage your donation requests",
                "Help people in emergency situations",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-600/20 bg-red-600/10 text-red-500">
                    <CheckCircle2 size={18} />
                  </div>

                  <span className="text-sm font-medium text-gray-400">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 border-t border-[#292929] pt-6">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <ShieldCheck size={18} className="text-red-500" />
              Your contribution can save someone&apos;s life.
            </div>

            <p className="mt-4 text-xs text-gray-700">
              © 2026 BloodLink. All rights reserved.
            </p>
          </div>
        </section>

        {/* Right Login Section */}
        <section className="flex items-center justify-center p-6 sm:p-12 lg:p-16">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <Link
              href="/"
              className="mb-10 inline-flex items-center gap-3 lg:hidden"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600">
                <Droplet
                  size={23}
                  fill="currentColor"
                  className="text-white"
                />
              </div>

              <span className="text-xl font-black text-gray-100">
                Blood<span className="text-red-500">Link</span>
              </span>
            </Link>

            {/* Heading */}
            <div className="mb-10">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-600/20 bg-red-600/10 text-red-500">
                <UserRound size={27} />
              </div>

              <p className="mb-3 text-xs font-bold uppercase tracking-[3px] text-red-500">
                Welcome Back
              </p>

              <h2 className="text-3xl font-black tracking-tight text-gray-100 sm:text-4xl">
                Login to Account
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                Enter your credentials to access your account.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-300">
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
                    disabled={isLoading}
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-semibold text-gray-300">
                    Password <span className="text-red-500">*</span>
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-red-500 transition hover:text-red-400"
                  >
                    Forgot Password?
                  </Link>
                </div>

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
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    disabled={isLoading}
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
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 cursor-pointer accent-red-600"
                  />

                  <span className="text-sm text-gray-400">
                    Remember me
                  </span>
                </label>

                <span className="text-xs text-gray-600">
                  <ShieldCheck
                    size={14}
                    className="mr-1 inline text-red-500"
                  />
                  Secure Login
                </span>
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-xl border border-red-900 bg-red-950/40 px-4 py-3 text-sm text-red-400">
                  {error}
                </div>
              )}

              {/* Success */}
              {success && (
                <div className="rounded-xl border border-green-900 bg-green-950/30 px-4 py-3 text-sm text-green-400">
                  {success}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-red-600 py-4 text-sm font-extrabold text-white shadow-lg shadow-red-950/40 transition hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-red-900/40 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Logging in...
                  </>
                ) : (
                  <>
                    Login to Account

                    <ArrowRight
                      size={19}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>

              {/* Register */}
              <div className="border-t border-[#303030] pt-7 text-center">
                <p className="text-sm text-gray-500">
                  Don&apos;t have an account?
                </p>

                <Link
                  href="/register"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-600/30 bg-red-600/10 px-6 py-3 text-sm font-bold text-red-500 transition hover:border-red-600 hover:bg-red-600 hover:text-white"
                >
                  <Heart size={17} />
                  Create New Account
                </Link>
              </div>
            </form>

            <p className="mt-10 text-center text-xs leading-6 text-gray-600">
              Together, we can make a difference.
              <br />

              <span className="font-semibold text-red-500">
                BloodLink Community
              </span>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}