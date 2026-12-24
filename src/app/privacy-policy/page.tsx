import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";

import { LegalPage, type LegalSection } from "@/app/components/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy | BloodLink",
  description:
    "Learn how BloodLink collects, uses, stores, and protects your personal information.",
};

const sections: LegalSection[] = [
  {
    title: "Information We Collect",
    paragraphs: [
      "We collect information you provide when you create an account, update your profile, create a donation request, search for donors, contribute to funding, or contact us.",
    ],
    bullets: [
      "Account details such as your name, email address, password, role, and account status.",
      "Donor profile details such as your blood group, district, upazila, and optional profile image.",
      "Donation request details such as recipient name, blood group, hospital, location, date, time, and contact information.",
      "Funding and payment information needed to record a contribution. Card and payment credentials are processed by our payment provider and are not stored by BloodLink.",
      "Messages you send to the BloodLink AI assistant so we can generate a response.",
    ],
  },
  {
    title: "How We Use Your Information",
    paragraphs: [
      "We use personal information to operate and improve BloodLink and to help donors, recipients, and volunteers connect safely.",
    ],
    bullets: [
      "Create and manage your account and provide dashboard features based on your role.",
      "Display donation requests and a public donor directory containing limited, relevant information.",
      "Allow donors and recipients to coordinate blood donation requests.",
      "Process and display funding contributions and maintain contribution records.",
      "Respond to support requests, prevent misuse, and maintain platform security.",
    ],
  },
  {
    title: "Public Information",
    paragraphs: [
      "Donation requests are publicly visible so people can find and respond to urgent needs. The public donor directory may show a donor's name, blood group, district, upazila, optional profile image, and membership date.",
      "Your email address and password are not shown in the public donor directory. You should avoid including sensitive medical or personal details in public request descriptions unless necessary for coordination.",
    ],
  },
  {
    title: "AI Assistant",
    paragraphs: [
      "When you use the AI assistant, the messages you submit may be sent to a third-party AI service to generate a reply. Please do not share passwords, payment details, or sensitive medical information in AI chat messages.",
    ],
  },
  {
    title: "How We Share Information",
    paragraphs: [
      "We do not sell your personal information. We may share information with trusted service providers that help us host the platform, store data, process payments, deliver image uploads, and provide AI responses. We may also disclose information when required by law or when necessary to protect the safety and rights of our users and the platform.",
    ],
  },
  {
    title: "Data Security",
    paragraphs: [
      "We use reasonable technical and organizational measures to protect personal information against unauthorized access, loss, or misuse. However, no online service can guarantee absolute security, and you are responsible for keeping your account password confidential.",
    ],
  },
  {
    title: "Your Choices and Rights",
    paragraphs: [
      "You can update your profile information from your dashboard. If you would like to request access to, correction of, or deletion of your personal information, please contact us. Some information may be retained where necessary for legal, security, or fraud-prevention purposes.",
    ],
  },
  {
    title: "Cookies and Local Storage",
    paragraphs: [
      "BloodLink uses cookies for authentication and session management. We may also use browser local storage to remember your light or dark theme preference.",
    ],
  },
  {
    title: "Changes to This Policy",
    paragraphs: [
      "We may update this Privacy Policy from time to time to reflect changes to our services or legal requirements. Any updates will be posted on this page with a revised last-updated date.",
    ],
  },
  {
    title: "Contact Us",
    paragraphs: [
      "If you have questions or concerns about this Privacy Policy or how your information is handled, please reach out through our contact page.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      badge="Privacy Policy"
      title="Your privacy matters to us"
      description="This Privacy Policy explains what information BloodLink collects, how we use it, and the choices you have over your personal data."
      updated="December 2026"
      icon={ShieldCheck}
      sections={sections}
    />
  );
}
