import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  collapsed?: boolean;
  className?: string;
}

export function BrandLogo({
  href = "/",
  collapsed = false,
  className,
}: BrandLogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/55 bg-primary-soft text-primary">
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 12.5C6.5 7 9.5 7 12 12C14.5 17 17.5 17 20 11.5"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="19.5" cy="7.5" r="2" fill="currentColor" />
        </svg>
      </span>
      {!collapsed ? (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[17px] font-bold uppercase tracking-[0.06em] text-foreground">
            Edu<span className="text-primary">Flow</span>
          </span>
        </span>
      ) : null}
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label="EduFlow Home"
    >
      {content}
    </Link>
  );
}
