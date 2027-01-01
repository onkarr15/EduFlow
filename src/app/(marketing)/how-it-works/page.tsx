import { CtaSection } from "@/components/marketing/cta-section";
import { HowItWorksSection } from "@/components/marketing/how-it-works-section";

export const metadata = {
  title: "How It Works",
  description:
    "Learn how EduFlow helps you plan goals, focus deeply, and track study consistency in three simple steps.",
};

export default function HowItWorksPage() {
  return (
    <div className="pt-6 sm:pt-10">
      <HowItWorksSection />
      <CtaSection />
    </div>
  );
}
