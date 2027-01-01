import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";

const PRODUCT_LINKS = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Smart Planner", href: "/planner" },
  { label: "Focus Mode", href: "/focus" },
  { label: "Analytics", href: "/analytics" },
  { label: "Notes", href: "/notes" },
  { label: "Resources", href: "/resources" },
  { label: "Study Circle", href: "/study-circle" },
];

const COMPANY_LINKS = [
  { label: "Features", href: "/features" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Study Circle", href: "/study-circle-info" },
  { label: "About", href: "/about" },
  { label: "Login", href: "/login" },
  { label: "Get Started", href: "/signup" },
];

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms and Conditions", href: "/terms-and-conditions" },
];

export function MarketingFooter() {
  return (
    <footer
      id="contact"
      className="border-t border-border bg-card/60"
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-4 lg:col-span-4">
            <BrandLogo href="/" />
            <p className="max-w-xs text-sm text-muted-foreground leading-relaxed">
              {siteConfig.tagline} A unified study planning and deep focus
              workspace designed for modern students.
            </p>
          </div>

          {/* Product Column */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-foreground">
              Product
            </h3>
            <ul className="mt-4 space-y-2.5">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore Column */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-foreground">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5">
              {COMPANY_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Column */}
          <div id="legal" className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-foreground">
              Legal
            </h3>
            <ul className="mt-4 space-y-2.5">
              {LEGAL_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
              Review our{" "}
              <Link
                href="/privacy-policy"
                className="text-primary hover:underline"
              >
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link
                href="/terms-and-conditions"
                className="text-primary hover:underline"
              >
                Terms &amp; Conditions
              </Link>{" "}
              (Version 1.0).
            </p>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-center justify-between gap-3 text-center text-xs text-muted-foreground sm:flex-row sm:text-left">
          <p>&copy; 2026 {siteConfig.name}. All rights reserved.</p>
          <p>{siteConfig.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
