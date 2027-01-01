import type { LucideIcon } from "lucide-react";

export type NavGroupId = "workspace" | "library" | "account";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  description: string;
  badge?: string;
  group: NavGroupId;
  mobilePrimary?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  category: "reminder" | "focus" | "circle" | "system";
}

export interface MetricCardData {
  id: string;
  label: string;
  value: string;
  change?: string;
  trend?: "up" | "down" | "neutral";
  description?: string;
  progress?: number;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  initials: string;
  avatarUrl?: string;
}

export interface PhaseModuleMeta {
  title: string;
  subtitle: string;
  phaseLabel: string;
  description: string;
  capabilities: string[];
}
