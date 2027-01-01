"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Menu, Search } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { CommandPalette } from "@/components/layout/command-palette";
import { NotificationPanel } from "@/components/layout/notification-panel";
import { UserMenu } from "@/components/layout/user-menu";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { getNavItemByPath } from "@/config/navigation";

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const pathname = usePathname();
  const activeItem = getNavItemByPath(pathname);
  const [commandOpen, setCommandOpen] = React.useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border surface-glass px-4 sm:px-6">
        {/* Left: Mobile menu + route title */}
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden text-muted-foreground hover:text-foreground"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="lg:hidden">
            <BrandLogo href="/dashboard" />
          </div>

          <div className="hidden lg:flex lg:flex-col min-w-0">
            <span className="font-display text-sm font-semibold text-foreground truncate">
              {activeItem?.title ?? "Workspace"}
            </span>
            <span className="text-xs text-muted-foreground truncate">
              {activeItem?.description ?? "EduFlow smart study workspace"}
            </span>
          </div>
        </div>

        {/* Right: Working Ctrl+K Command Palette trigger, theme, notifications, profile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="hidden md:inline-flex h-9 w-52 lg:w-64 items-center gap-2 rounded-xl border border-border bg-background px-3 text-xs text-muted-foreground transition-colors hover:border-primary/35 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            aria-label="Open quick navigation"
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="flex-1 text-left truncate">Quick jump...</span>
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              Ctrl K
            </kbd>
          </button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setCommandOpen(true)}
            className="md:hidden text-muted-foreground hover:text-foreground"
            aria-label="Open quick navigation"
          >
            <Search className="h-4 w-4" />
          </Button>

          <ThemeToggle />
          <NotificationPanel />
          <div className="hidden sm:block h-5 w-px bg-border mx-0.5" />
          <UserMenu />
        </div>
      </header>

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </>
  );
}
