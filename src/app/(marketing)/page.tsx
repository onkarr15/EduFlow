"use client";

import * as React from "react";
import { CtaSection } from "@/components/marketing/cta-section";
import { HeroSection } from "@/components/marketing/hero-section";
import { prefersReducedMotion, registerGsapPlugins } from "@/lib/gsap";

export default function LandingPage() {
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!rootRef.current || prefersReducedMotion()) return;
    const gsap = registerGsapPlugins();

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-reveal]", {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef}>
      <HeroSection />
      <CtaSection />
    </div>
  );
}
