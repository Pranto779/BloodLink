"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Donation Requests", href: "/donation-requests" },
  { name: "Search Donors", href: "/search" },
  { name: "AI Assistant", href: "/ai-assistant" },
  { name: "Funding", href: "/dashboard/funding" },
];

const supportLinks = [
  { name: "About Us", href: "/about" },
  { name: "Contact Us", href: "/contact" },
  { name: "Privacy Policy", href: "/privacy-policy" },
  { name: "Terms & Conditions", href: "/terms" },
];

function BloodIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7">
      <path d="M12 2.5C9.5 6.2 5 11.2 5 15.5a7 7 0 0 0 14 0c0-4.3-4.5-9.3-7-13Z" />
    </svg>
  );
}

function SocialIcon({ children }: { children: React.ReactNode }) {
  return (
    <a
      href="#"
      aria-label="Social media"
      className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-red-500 hover:bg-[#DC2626] hover:text-white hover:shadow-md hover:shadow-red-600/20"
    >
      {children}
    </a>
  );
}

export default function Footer() {
  const pathname = usePathname();

  // The dashboard has its own fixed sidebar layout and should not render the
  // public footer, which would otherwise sit behind the sidebar.
  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer className="relative overflow-hidden border-t border-border/80 bg-card text-foreground">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#DC2626] via-[#B91C1C] to-[#DC2626]" />
      <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-red-500/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 pb-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_0.8fr_1fr] lg:gap-12">
          {/* Brand */}
          <div className="space-y-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#B91C1C] text-white shadow-md shadow-red-600/25">
                <BloodIcon />
              </div>

              <span className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Blood<span className="text-[#DC2626]">Link</span>
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-7 text-muted-foreground">
              Connecting hearts, saving lives. Join our community and help
              people in need by donating blood. Every drop counts.
            </p>

            <div className="flex gap-3">
              <SocialIcon>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                  <path d="M13.4 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.1H10v8h3.4Z" />
                </svg>
              </SocialIcon>

              <SocialIcon>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                  <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
                </svg>
              </SocialIcon>

              <SocialIcon>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                  <path d="M12 .8a11.2 11.2 0 0 0-3.5 21.8c.6.1.8-.2.8-.6v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.6-1.3-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 .1.7 2.1 3.3 1.6.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.1 1.2a10.8 10.8 0 0 1 5.7 0c2.1-1.5 3.1-1.2 3.1-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.3.8 1 .8 2v3c0 .4.2.7.8.6A11.2 11.2 0 0 0 12 .8Z" />
                </svg>
              </SocialIcon>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-xs font-bold tracking-[0.18em] text-zinc-900 uppercase dark:text-white">
              Quick Links
            </h3>

            <ul className="space-y-3.5">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition hover:text-red-600"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="mb-5 text-xs font-bold tracking-[0.18em] text-zinc-900 uppercase dark:text-white">
              Support
            </h3>

            <ul className="space-y-3.5">
              {supportLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition hover:text-red-600"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-xs font-bold tracking-[0.18em] text-zinc-900 uppercase dark:text-white">
              Get In Touch
            </h3>

            <div className="space-y-4 text-sm">
              <div>
                <p className="font-semibold">Email</p>
                <a
                  href="mailto:support@bloodlink.com"
                  className="text-muted-foreground transition hover:text-red-600"
                >
                  support@bloodlink.com
                </a>
              </div>

              <div>
                <p className="font-semibold">Phone</p>
                <a
                  href="tel:+8801000000000"
                  className="text-muted-foreground transition hover:text-red-600"
                >
                  +880 1000-000000
                </a>
              </div>

              <div>
                <p className="font-semibold">Location</p>
                <p className="text-muted-foreground">Bangladesh</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border/80 py-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs font-medium text-muted-foreground">
            © 2026 BloodLink. All rights reserved.
          </p>

          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            Made with <span className="text-[#DC2626]">♥</span> for humanity
          </p>
        </div>
      </div>
    </footer>
  );
}