import {
  BarChart3,
  BookOpen,
  CalendarClock,
  FolderOpen,
  LayoutDashboard,
  Settings,
  Timer,
  User,
  Users,
} from "lucide-react";
import type { NavGroupId, NavItem } from "@/types";

export const NAV_GROUP_LABELS: Record<NavGroupId, string> = {
  workspace: "Workspace",
  library: "Library & Community",
  account: "Account",
};

export const APP_NAV_ITEMS: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "Overview of your daily study plan, streaks, and progress",
    group: "workspace",
    mobilePrimary: true,
  },
  {
    title: "Planner",
    href: "/planner",
    icon: CalendarClock,
    description: "Smart schedule, tasks, deadlines, and time blocking",
    group: "workspace",
    mobilePrimary: true,
  },
  {
    title: "Focus",
    href: "/focus",
    icon: Timer,
    description: "Distraction-free Pomodoro and deep work timer sessions",
    group: "workspace",
    mobilePrimary: true,
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: BarChart3,
    description: "Study time trends, subject mastery, and consistency metrics",
    group: "workspace",
    mobilePrimary: true,
  },
  {
    title: "Notes",
    href: "/notes",
    icon: BookOpen,
    description: "Structured lecture notes, summaries, and quick capture",
    group: "library",
  },
  {
    title: "Resources",
    href: "/resources",
    icon: FolderOpen,
    description: "Bookmarks, PDFs, syllabus files, and study materials",
    group: "library",
  },
  {
    title: "Study Circle",
    href: "/study-circle",
    icon: Users,
    description: "Shared accountability rooms and peer study groups",
    group: "library",
  },
  {
    title: "Profile",
    href: "/profile",
    icon: User,
    description: "Academic profile, study preferences, and achievements",
    group: "account",
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    description: "Appearance, notifications, integrations, and security",
    group: "account",
  },
];

export const MOBILE_PRIMARY_NAV_ITEMS = APP_NAV_ITEMS.filter(
  (item) => item.mobilePrimary
);

export function getNavItemByPath(pathname: string): NavItem | undefined {
  return APP_NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
}
