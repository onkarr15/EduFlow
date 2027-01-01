"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import {
  MobileProductsMenu,
  ProductsMegaMenu,
} from "@/components/marketing/products-mega-menu";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { ALL_PRODUCT_HREFS } from "@/config/products-mega-menu";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function MarketingNavbar() {
  const pathname = usePathname();
  const headerRef = React.useRef<HTMLElement>(null);
  const closeTimerRef = React.useRef<number | null>(null);
  const openedByHoverAtRef = React.useRef<number>(0);

  const [megaOpen, setMegaOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  const isProductActive = ALL_PRODUCT_HREFS.has(pathname);

  const clearCloseTimer = React.useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMegaMenu = React.useCallback(() => {
    clearCloseTimer();
    setMegaOpen((prev) => {
      if (!prev) {
        openedByHoverAtRef.current = Date.now();
      }
      return true;
    });
  }, [clearCloseTimer]);

  const handleProductClick = React.useCallback(() => {
    clearCloseTimer();
    const justOpenedByHover =
      openedByHoverAtRef.current > 0 &&
      Date.now() - openedByHoverAtRef.current < 400;
    if (justOpenedByHover) {
      openedByHoverAtRef.current = 0;
      setMegaOpen(true);
      return;
    }
    openedByHoverAtRef.current = 0;
    setMegaOpen((prev) => !prev);
  }, [clearCloseTimer]);

  const scheduleCloseMegaMenu = React.useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      openedByHoverAtRef.current = 0;
      setMegaOpen(false);
    }, 160);
  }, [clearCloseTimer]);

  // Cleanup timer on unmount
  React.useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  // Scroll state
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape & outside-click dismissal
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setMegaOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  return (
    <header
      ref={headerRef}
      className={cn(
        "sticky top-0 z-50 border-b transition-all duration-200",
        scrolled || megaOpen
          ? "border-border surface-glass shadow-xs"
          : "border-transparent bg-background/85 backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo href="/" />

        <nav
          className="hidden items-center gap-2 text-sm font-medium md:flex"
          aria-label="Primary navigation"
        >
          <Link
            href="/features"
            onMouseEnter={scheduleCloseMegaMenu}
            className={cn(
              "rounded-lg px-3 py-2 transition-colors",
              pathname === "/features"
                ? "text-primary font-semibold"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            )}
          >
            Features
          </Link>

          <Link
            href="/how-it-works"
            onMouseEnter={scheduleCloseMegaMenu}
            className={cn(
              "rounded-lg px-3 py-2 transition-colors",
              pathname === "/how-it-works"
                ? "text-primary font-semibold"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            )}
          >
            How It Works
          </Link>

          {/* Interactive Animated Product Mega Menu Trigger */}
          <button
            type="button"
            onMouseEnter={openMegaMenu}
            onMouseLeave={scheduleCloseMegaMenu}
            onClick={handleProductClick}
            aria-expanded={megaOpen}
            aria-controls="products-mega-menu"
            aria-haspopup="menu"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
              megaOpen || isProductActive
                ? "bg-primary-soft text-primary font-semibold"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            )}
          >
            <span>Product</span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-200",
                megaOpen && "rotate-180"
              )}
              aria-hidden="true"
            />
          </button>

          <Link
            href="/about"
            onMouseEnter={scheduleCloseMegaMenu}
            className={cn(
              "rounded-lg px-3 py-2 transition-colors",
              pathname === "/about"
                ? "text-primary font-semibold"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            )}
          >
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="hidden md:inline-flex"
          >
            <Link href="/login">Login</Link>
          </Button>
          <Button size="sm" asChild className="hidden md:inline-flex">
            <Link href="/signup">
              Get Started
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            className="md:hidden text-foreground"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            aria-controls="marketing-mobile-menu"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Desktop 4-Column Animated Mega Menu */}
      <ProductsMegaMenu
        open={megaOpen}
        onClose={() => setMegaOpen(false)}
        onMouseEnter={openMegaMenu}
        onMouseLeave={scheduleCloseMegaMenu}
      />

      {/* Animated Mobile Navigation Menu */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="marketing-mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="overflow-hidden border-t border-border bg-card md:hidden max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            <nav
              className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
              aria-label="Mobile navigation"
            >
              <Link
                href="/features"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  pathname === "/features"
                    ? "bg-primary-soft text-primary"
                    : "text-foreground hover:bg-muted"
                )}
              >
                Features
              </Link>

              <Link
                href="/how-it-works"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  pathname === "/how-it-works"
                    ? "bg-primary-soft text-primary"
                    : "text-foreground hover:bg-muted"
                )}
              >
                How It Works
              </Link>

              <MobileProductsMenu onNavigate={() => setMobileOpen(false)} />

              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  pathname === "/about"
                    ? "bg-primary-soft text-primary"
                    : "text-foreground hover:bg-muted"
                )}
              >
                About
              </Link>

              <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-border pt-4">
                <Button variant="outline" size="sm" asChild>
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    Login
                  </Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/signup" onClick={() => setMobileOpen(false)}>
                    Get Started
                  </Link>
                </Button>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
