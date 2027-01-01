"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { APP_NAV_ITEMS, NAV_GROUP_LABELS } from "@/config/navigation";
import { SPRING_SNAPPY } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { NavGroupId } from "@/types";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  className?: string;
}

const GROUP_ORDER: NavGroupId[] = ["workspace", "library", "account"];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  className,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 76 : 256 }}
      transition={SPRING_SNAPPY}
      className={cn(
        "hidden lg:flex lg:flex-col lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-sidebar-border bg-sidebar select-none",
        className
      )}
      aria-label="Primary sidebar navigation"
    >
      {/* Top Brand Header */}
      <div
        className={cn(
          "flex h-16 items-center border-b border-sidebar-border px-4",
          collapsed ? "justify-center px-2" : "justify-between"
        )}
      >
        <BrandLogo href="/dashboard" collapsed={collapsed} />
        {!collapsed ? (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="text-muted-foreground hover:text-foreground"
          >
            <PanelLeftClose className="h-4 w-4" />
          </Button>
        ) : null}
      </div>

      {/* Expand button when collapsed */}
      {collapsed ? (
        <div className="flex justify-center pt-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                className="text-muted-foreground hover:text-foreground"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Expand sidebar</TooltipContent>
          </Tooltip>
        </div>
      ) : null}

      {/* Navigation Groups */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-5">
          {GROUP_ORDER.map((groupId, groupIndex) => {
            const items = APP_NAV_ITEMS.filter((item) => item.group === groupId);
            return (
              <div key={groupId}>
                {groupIndex > 0 && collapsed ? (
                  <Separator className="my-3 opacity-60" />
                ) : null}
                {!collapsed ? (
                  <p className="mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {NAV_GROUP_LABELS[groupId]}
                  </p>
                ) : null}
                <ul className="space-y-1">
                  {items.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
                    const Icon = item.icon;

                    const linkContent = (
                      <Link
                        href={item.href}
                        className={cn(
                          "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          collapsed && "justify-center px-2",
                          isActive
                            ? "text-sidebar-active-foreground"
                            : "text-sidebar-foreground hover:bg-muted/80 hover:text-foreground"
                        )}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {isActive ? (
                          <motion.span
                            layoutId="sidebar-active-pill"
                            transition={SPRING_SNAPPY}
                            className="absolute inset-0 rounded-xl bg-sidebar-active"
                          />
                        ) : null}
                        <Icon
                          className={cn(
                            "relative z-10 h-4.5 w-4.5 shrink-0",
                            isActive ? "text-primary" : "text-muted-foreground"
                          )}
                          aria-hidden="true"
                        />
                        {!collapsed ? (
                          <span className="relative z-10 truncate">
                            {item.title}
                          </span>
                        ) : null}
                      </Link>
                    );

                    return (
                      <li key={item.href}>
                        {collapsed ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              {linkContent}
                            </TooltipTrigger>
                            <TooltipContent side="right">
                              {item.title}
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          linkContent
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Bottom Tagline Card */}
      {!collapsed ? (
        <div className="border-t border-sidebar-border p-3">
          <div className="rounded-xl border border-border/80 bg-gradient-to-br from-primary-soft via-background-elevated to-accent-soft p-3.5">
            <p className="font-display text-xs font-semibold text-foreground">
              EduFlow Foundation
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
              Plan Smart. Focus Deep. Achieve More.
            </p>
          </div>
        </div>
      ) : null}
    </motion.aside>
  );
}
