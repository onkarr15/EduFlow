import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BarChart3,
  BookOpen,
  Calendar,
  CalendarClock,
  CheckSquare,
  Clock,
  Flag,
  FolderOpen,
  History,
  Share2,
  Target,
  Timer,
  Trophy,
  Users,
} from "lucide-react";

export interface MegaMenuProductItem {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export interface MegaMenuCategory {
  id: string;
  heading: string;
  items: MegaMenuProductItem[];
}

export const PRODUCTS_MEGA_MENU: MegaMenuCategory[] = [
  {
    id: "plan",
    heading: "Plan",
    items: [
      {
        title: "Smart Planner",
        description:
          "Organize your academic goals, tasks and deadlines in one place.",
        href: "/planner",
        icon: CalendarClock,
      },
      {
        title: "Academic Goals",
        description: "Set meaningful study goals and track your progress.",
        href: "/planner",
        icon: Target,
      },
      {
        title: "Task Management",
        description:
          "Manage daily assignments, priorities and academic activities.",
        href: "/planner",
        icon: CheckSquare,
      },
      {
        title: "Study Calendar",
        description: "Plan your study schedule and manage upcoming deadlines.",
        href: "/planner",
        icon: Calendar,
      },
    ],
  },
  {
    id: "focus",
    heading: "Focus",
    items: [
      {
        title: "Focus Mode",
        description:
          "Concentrate on your studies using distraction-free focus sessions.",
        href: "/focus",
        icon: Timer,
      },
      {
        title: "Pomodoro Timer",
        description:
          "Improve productivity using customizable study and break intervals.",
        href: "/focus",
        icon: Clock,
      },
      {
        title: "Study Sessions",
        description: "Track and review your individual study sessions.",
        href: "/focus",
        icon: History,
      },
      {
        title: "Productivity Tracking",
        description:
          "Understand your study consistency and productivity patterns.",
        href: "/analytics",
        icon: Activity,
      },
    ],
  },
  {
    id: "track-organize",
    heading: "Track and Organize",
    items: [
      {
        title: "Analytics Dashboard",
        description:
          "Understand your daily, weekly and monthly study performance.",
        href: "/analytics",
        icon: BarChart3,
      },
      {
        title: "Notes",
        description: "Create, organize and manage your academic notes.",
        href: "/notes",
        icon: BookOpen,
      },
      {
        title: "Resource Library",
        description:
          "Keep PDFs, learning materials and useful study links organized.",
        href: "/resources",
        icon: FolderOpen,
      },
      {
        title: "Achievements",
        description:
          "Monitor your milestones, study streaks and accomplishments.",
        href: "/dashboard",
        icon: Trophy,
      },
    ],
  },
  {
    id: "collaborate",
    heading: "Collaborate",
    items: [
      {
        title: "Study Circle",
        description:
          "Connect with friends and collaborate on shared academic goals.",
        href: "/study-circle-info",
        icon: Users,
      },
      {
        title: "Study Challenges",
        description:
          "Participate in group study challenges and track progress.",
        href: "/study-circle-info",
        icon: Flag,
      },
      {
        title: "Shared Goals",
        description:
          "Share selected milestones and accountability goals with your group.",
        href: "/study-circle-info",
        icon: Share2,
      },
    ],
  },
];

export const ALL_PRODUCT_HREFS = new Set(
  PRODUCTS_MEGA_MENU.flatMap((cat) => cat.items.map((item) => item.href))
);
