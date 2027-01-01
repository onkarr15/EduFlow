import { CtaSection } from "@/components/marketing/cta-section";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const metadata = {
  title: "About",
  description:
    "About EduFlow — a calm, modern student productivity platform designed for deep focus and measurable progress.",
};

const PRINCIPLES = [
  {
    title: "Calm by design",
    description:
      "Clean typography, generous spacing, and restrained motion keep attention on your study material instead of noisy interfaces.",
  },
  {
    title: "Privacy first",
    description:
      "Personal tasks, notes, and focus sessions stay strictly isolated per account. Sharing with Study Circle is always explicit.",
  },
  {
    title: "Accurate tracking",
    description:
      "Timestamp-based timers and verified completion rules ensure streaks and analytics reflect real study effort.",
  },
];

export default function AboutPage() {
  return (
    <div className="pt-6 sm:pt-10">
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl text-center space-y-4">
          <Badge variant="default">About EduFlow</Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground text-balance sm:text-5xl">
            Designed for calm focus, not notification overload
          </h1>
          <p className="text-sm text-muted-foreground text-balance leading-relaxed sm:text-base">
            Most student tools feel either too rigid like enterprise software or
            too cluttered to actually study in. EduFlow pairs smart structure
            with serene visual clarity across desktop, tablet, and mobile.
          </p>
        </div>

        <div className="mt-12 grid items-stretch gap-5 md:grid-cols-3">
          {PRINCIPLES.map((item) => (
            <Card key={item.title} className="flex flex-col p-6">
              <h2 className="font-display text-lg font-semibold text-foreground">
                {item.title}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {item.description}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <CtaSection />
    </div>
  );
}
