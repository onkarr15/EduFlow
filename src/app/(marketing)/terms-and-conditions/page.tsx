import type { Metadata } from "next";
import { TermsAndConditionsContent } from "@/components/marketing/terms-content";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Please review the terms governing your access to and use of EduFlow.",
};

export default function TermsAndConditionsPage() {
  return <TermsAndConditionsContent />;
}
