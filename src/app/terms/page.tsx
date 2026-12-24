import type { Metadata } from "next";
import { FileText } from "lucide-react";

import { LegalPage, type LegalSection } from "@/app/components/legal-page";

export const metadata: Metadata = {
  title: "Terms & Conditions | BloodLink",
  description:
    "Read the Terms & Conditions for using the BloodLink blood donation platform.",
};

const sections: LegalSection[] = [
  {
    title: "Acceptance of Terms",
    paragraphs: [
      "By creating an account, browsing BloodLink, or using any of our features, you agree to these Terms & Conditions. If you do not agree with these terms, please do not use the platform.",
    ],
  },
  {
    title: "About BloodLink",
    paragraphs: [
      "BloodLink is a community platform that helps people share blood donation requests, discover donors, and support the operation of the service through voluntary funding. BloodLink is not a hospital, blood bank, medical provider, or emergency medical service.",
    ],
  },
  {
    title: "Eligibility and Accounts",
    paragraphs: [
      "You must provide accurate, current, and complete information when creating an account and keep your profile information up to date. You are responsible for maintaining the confidentiality of your login credentials and for all activity that occurs under your account.",
    ],
  },
  {
    title: "Donor and Recipient Responsibilities",
    paragraphs: [
      "Donors and recipients are responsible for verifying information before making donation arrangements. Blood donation eligibility, screening, and medical decisions are determined by qualified healthcare professionals and blood collection centers.",
      "You should never donate blood or make medical decisions based solely on information found on BloodLink.",
    ],
  },
  {
    title: "Donation Requests and Donor Directory",
    paragraphs: [
      "Donation requests and donor listings are provided to help community members connect. We do not guarantee that a request will receive a response, that a donor will be available, or that a donation will take place.",
      "You must not post false, misleading, harmful, or unauthorized information, and you must not use the platform to buy, sell, or illegally trade blood or blood products.",
    ],
  },
  {
    title: "Funding and Payments",
    paragraphs: [
      "Funding contributions are voluntary and help support the operation and improvement of BloodLink. Payments are processed by a third-party payment provider. We do not store full card details on our servers.",
      "Contribution records may be displayed on the platform for transparency. Unless required by applicable law, contributions are generally non-refundable.",
    ],
  },
  {
    title: "AI Assistant",
    paragraphs: [
      "The BloodLink AI assistant provides general platform guidance and informational responses. AI-generated content may be incomplete or inaccurate and should not be treated as medical advice or a substitute for professional care.",
    ],
  },
  {
    title: "Prohibited Conduct",
    bullets: [
      "Using the platform for unlawful, fraudulent, or harmful purposes.",
      "Impersonating another person or providing false identity or donor information.",
      "Harassing, threatening, or abusing other users.",
      "Attempting to access accounts, systems, or data without authorization.",
      "Posting spam, malicious content, or misleading donation requests.",
    ],
  },
  {
    title: "Account Suspension and Termination",
    paragraphs: [
      "We may suspend, restrict, or terminate an account if we believe the account violates these terms, poses a risk to other users, or is used for misuse or abuse. You may stop using BloodLink at any time.",
    ],
  },
  {
    title: "Limitation of Liability",
    paragraphs: [
      "BloodLink is provided on an \"as is\" and \"as available\" basis. To the fullest extent permitted by law, BloodLink is not responsible for the actions, omissions, or conduct of any user, or for any loss, injury, or damage arising from reliance on platform content or arrangements made between users.",
    ],
  },
  {
    title: "Changes to These Terms",
    paragraphs: [
      "We may update these Terms & Conditions from time to time. Changes take effect when posted on this page with a revised last-updated date. Continued use of BloodLink after changes are posted means you accept the updated terms.",
    ],
  },
  {
    title: "Contact Us",
    paragraphs: [
      "If you have questions about these Terms & Conditions, please contact us through our contact page.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      badge="Terms & Conditions"
      title="Rules for using BloodLink"
      description="Please read these terms carefully. They explain your responsibilities and how the BloodLink platform works."
      updated="December 2026"
      icon={FileText}
      sections={sections}
    />
  );
}
