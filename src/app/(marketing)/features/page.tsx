import { CtaSection } from "@/components/marketing/cta-section";
import { FeaturesSection } from "@/components/marketing/features-section";

export const metadata = {
  title: "Features",
  description:
    "Explore EduFlow's six integrated study tools: Smart Planner, Focus Mode, Analytics, Notes, Resources, and Study Circle.",
};

export default function FeaturesPage() {
  return (
    <div className="pt-6 sm:pt-10">
      <FeaturesSection />
      <CtaSection />
    </div>
  );
}
