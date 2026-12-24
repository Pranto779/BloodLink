"use client";

import { useState, type FormEvent } from "react";

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    console.log("Contact form:", formData);

    setSubmitted(true);

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-[#FFF8F8] px-5 py-20 sm:px-6 sm:py-24 lg:px-8 dark:bg-[#18181B]"
    >
      <div className="pointer-events-none absolute top-20 -left-32 h-72 w-72 rounded-full bg-red-500/5 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-red-500/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-white px-3.5 py-1.5 text-[11px] font-bold tracking-[0.16em] text-[#B91C1C] uppercase shadow-xs dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
            Get In Touch
          </span>

          <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.025em] text-zinc-900 sm:text-4xl lg:text-[44px] dark:text-white">
            Let&apos;s Make a Difference{" "}
            <span className="text-[#DC2626]">Together</span>
          </h2>

          <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
            Have questions, suggestions, or need assistance? We&apos;re here
            to help. Reach out to BloodLink and become part of our life-saving
            community.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Contact Information */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#27272A] via-[#1F1F23] to-[#4C171B] p-7 text-white shadow-xl shadow-zinc-950/15 sm:p-9 lg:col-span-2">
            <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full border-[35px] border-white/[0.06]" />
            <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full border-[40px] border-red-500/10" />
            <div className="absolute top-0 right-0 h-40 w-1 bg-gradient-to-b from-[#DC2626] to-transparent" />

            <div className="relative z-10">
              <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-red-200 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
                Support Center
              </span>

              <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Contact Information
              </h3>

              <p className="mt-3 max-w-xs text-sm leading-6 text-zinc-300">
                We&apos;re always ready to connect with donors, volunteers,
                and people who want to save lives.
              </p>

              <div className="mt-9 space-y-6">
                {/* Email */}
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-red-500/15 text-red-200">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-5 w-5"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-zinc-400">Email Us</p>
                    <a
                      href="mailto:support@bloodlink.com"
                      className="mt-1 block text-sm font-semibold transition hover:text-red-300"
                    >
                      support@bloodlink.com
                    </a>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-red-500/15 text-red-200">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-5 w-5"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.8a2 2 0 0 1-.45 2.11L8.08 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.57 2.8.69A2 2 0 0 1 22 16.92Z" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-zinc-400">Call Us</p>
                    <a
                      href="tel:+8801000000000"
                      className="mt-1 block text-sm font-semibold transition hover:text-red-300"
                    >
                      +880 1000-000000
                    </a>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-red-500/15 text-red-200">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-5 w-5"
                    >
                      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-zinc-400">Our Location</p>
                    <p className="mt-1 text-sm font-semibold">Bangladesh</p>
                  </div>
                </div>
              </div>

              {/* Bottom Message */}
              <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
                <div className="flex items-center gap-2">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-5 w-5 text-white"
                  >
                    <path d="M12 21.35 10.55 20C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09A6 6 0 0 1 16.5 3C19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.51L12 21.35Z" />
                  </svg>
                  <span className="font-bold">Every Drop Matters</span>
                </div>

                <p className="mt-2 text-sm leading-6 text-zinc-300">
                  Your one message could be the beginning of someone&apos;s
                  life-saving journey.
                </p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="rounded-3xl border border-border/90 bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_20px_45px_-35px_rgba(127,29,29,0.35)] sm:p-9 lg:col-span-3 dark:bg-card">
            <h3 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Send Us a Message
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Fill out the form below and we&apos;ll get back to you.
            </p>

            {submitted && (
              <div
                role="status"
                className="mt-6 rounded-xl border border-emerald-200/70 bg-emerald-50 px-4 py-3 text-sm font-semibold text-[#16A34A] dark:border-emerald-900/50 dark:bg-emerald-950/25 dark:text-emerald-300"
              >
                Thank you! Your message has been submitted.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Name */}
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block text-sm font-semibold text-foreground"
                  >
                    Your Name
                  </label>

                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm text-foreground shadow-xs outline-none transition placeholder:text-muted-foreground/75 hover:border-red-200 focus:border-red-500 focus:ring-3 focus:ring-red-500/15 dark:bg-card"
                  />
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block text-sm font-semibold text-foreground"
                  >
                    Email Address
                  </label>

                  <input
                    id="contact-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm text-foreground shadow-xs outline-none transition placeholder:text-muted-foreground/75 hover:border-red-200 focus:border-red-500 focus:ring-3 focus:ring-red-500/15 dark:bg-card"
                  />
                </div>
              </div>

              {/* Subject */}
              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-2 block text-sm font-semibold text-foreground"
                >
                  Subject
                </label>

                <input
                  id="contact-subject"
                  type="text"
                  required
                  placeholder="What is this about?"
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  className="h-11 w-full rounded-xl border border-input bg-white px-3.5 text-sm text-foreground shadow-xs outline-none transition placeholder:text-muted-foreground/75 hover:border-red-200 focus:border-red-500 focus:ring-3 focus:ring-red-500/15 dark:bg-card"
                />
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block text-sm font-semibold text-foreground"
                >
                  Your Message
                </label>

                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  minLength={10}
                  placeholder="Write your message here..."
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  className="w-full resize-none rounded-xl border border-input bg-white px-3.5 py-3 text-sm text-foreground shadow-xs outline-none transition placeholder:text-muted-foreground/75 hover:border-red-200 focus:border-red-500 focus:ring-3 focus:ring-red-500/15 dark:bg-card"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#DC2626] to-[#B91C1C] px-6 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-red-600/25 active:translate-y-0 sm:w-auto"
              >
                Send Message

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}