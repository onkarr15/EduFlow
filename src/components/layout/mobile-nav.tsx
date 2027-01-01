"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  APP_NAV_ITEMS,
  MOBILE_PRIMARY_NAV_ITEMS,
  NAV_GROUP_LABELS,
} from "@/config/navigation";
import { cn } from "@/lib/utils";
import type { NavGroupId } from "@/types";

const GROUP_ORDER: NavGroupId[] = ["workspace", "library", "account"];

interface MobileDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: React.ReactNode;
}

export function MobileNavDrawer({
  open,
  onOpenChange,
  trigger,
}: MobileDrawerProps) {
  const pathname = usePathname();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {trigger ? <SheetTrigger asChild>{trigger}</SheetTrigger> : null}
      <SheetContent side="left" className="p-0">
        <div className="flex h-16 items-center border-b border-border px-5">
          <BrandLogo href="/dashboard" />
          <SheetTitle className="sr-only">EduFlow Navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Navigate between EduFlow workspace sections.
          </SheetDescription>
        </div>
        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-5" aria-label="Mobile drawer navigation">
            {GROUP_ORDER.map((groupId) => {
              const items = APP_NAV_ITEMS.filter(
                (item) => item.group === groupId
              );
              return (
                <div key={groupId}>
                  <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {NAV_GROUP_LABELS[groupId]}
                  </p>
                  <ul className="space-y-1">
                    {items.map((item) => {
                      const isActive =
                        pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);
                      const Icon = item.icon;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => onOpenChange(false)}
                            className={cn(
                              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                              isActive
                                ? "bg-sidebar-active text-sidebar-active-foreground"
                                : "text-foreground hover:bg-muted"
                            )}
                            aria-current={isActive ? "page" : undefined}
                          >
                            <Icon
                              className={cn(
                                "h-4.5 w-4.5 shrink-0",
                                isActive
                                  ? "text-primary"
                                  : "text-muted-foreground"
                              )}
                            />
                            <span>{item.title}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

interface MobileBottomNavProps {
  onOpenMore: () => void;
}

export function MobileBottomNav({ onOpenMore }: MobileBottomNavProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border surface-glass safe-bottom lg:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
        {MOBILE_PRIMARY_NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <span
                className={cn(
                  "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                  isActive && "bg-primary-soft"
                )}
              >
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <span className="truncate max-w-full px-0.5">{item.title}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={onOpenMore}
          className="flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
          aria-label="Open full navigation menu"
        >
          <span className="flex h-7 w-11 items-center justify-center rounded-full">
            <Menu className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span>More</span>
        </button>
      </div>
    </nav>
  );
}
