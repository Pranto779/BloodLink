import type { Metadata } from "next";

import ContactSection from "@/app/components/contact-section";

export const metadata: Metadata = {
  title: "Contact Us | BloodLink",
  description:
    "Get in touch with the BloodLink team for support, questions, or feedback.",
};

export default function ContactPage() {
  return (
    <main className="min-h-[calc(100vh-72px)] flex-1 bg-[#FFF8F8] dark:bg-[#18181B]">
      <h1 className="sr-only">Contact BloodLink</h1>
      <ContactSection />
    </main>
  );
}
