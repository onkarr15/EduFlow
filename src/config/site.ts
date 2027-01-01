export const siteConfig = {
  name: "EduFlow",
  tagline: "Plan Smart. Focus Deep. Achieve More.",
  category: "Smart Student Productivity and Study Management Platform",
  description:
    "EduFlow is a modern smart study planner that helps students organize coursework, enter deep focus sessions, track analytics, and collaborate effortlessly.",
  url: "https://eduflow.app",
  version: "0.1.0",
} as const;

export type SiteConfig = typeof siteConfig;
