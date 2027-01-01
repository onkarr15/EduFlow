import type { Metadata } from "next";
import { PrivacyPolicyContent } from "@/components/marketing/privacy-policy-content";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Understand how EduFlow collects, uses, stores, protects, and manages your personal and academic information.",
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyContent />;
}
