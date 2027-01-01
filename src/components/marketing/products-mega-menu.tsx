"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import {
  PRODUCTS_MEGA_MENU,
  type MegaMenuCategory,
  type MegaMenuProductItem,
} from "@/config/products-mega-menu";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";

function MegaMenuItem({
  item,
  onNavigate,
}: {
  item: MegaMenuProductItem;
  onNavigate: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      role="menuitem"
      className="group flex items-start gap-3 rounded-xl px-2.5 py-2 transition-colors duration-150 hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground transition-colors duration-150 group-hover:border-primary/40 group-hover:bg-primary-soft group-hover:text-primary">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-[13.5px] font-semibold leading-snug text-foreground transition-colors duration-150 group-hover:text-primary">
            {item.title}
          </span>
          {item.badge ? (
            <span className="inline-flex items-center rounded-md bg-foreground px-1.5 py-0.5 text-[10px] font-semibold leading-none text-background">
              {item.badge}
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">
          {item.description}
        </p>
      </div>
    </Link>
  );
}

function MegaMenuColumn({
  category,
  index,
  onNavigate,
}: {
  category: MegaMenuCategory;
  index: number;
  onNavigate: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.2,
        delay: index * 0.03,
        ease: EASE_OUT_EXPO,
      }}
      className={cn(
        "flex flex-col lg:w-1/4",
        index > 0 && "lg:border-l lg:border-border/70 lg:pl-5",
        index < PRODUCTS_MEGA_MENU.length - 1 && "lg:pr-5"
      )}
    >
      <p className="mb-3 px-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
        {category.heading}
      </p>
      <div className="flex flex-col gap-1">
        {category.items.map((item) => (
          <MegaMenuItem
            key={item.title}
            item={item}
            onNavigate={onNavigate}
          />
        ))}
      </div>
    </motion.div>
  );
}

interface ProductsMegaMenuProps {
  open: boolean;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export function ProductsMegaMenu({
  open,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: ProductsMegaMenuProps) {
  return (
    <AnimatePresence>
      {open ? (
        <div
          className="absolute inset-x-0 top-full z-50 px-4 pt-2 sm:px-6 lg:px-8"
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
        >
          <motion.div
            id="products-mega-menu"
            role="menu"
            aria-label="EduFlow Products"
            initial={{ opacity: 0, y: 10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            style={{
              maxWidth: "1180px",
              boxShadow: "0 24px 60px -16px rgba(0, 0, 0, 0.16)",
            }}
            className="mx-auto w-full overflow-hidden rounded-2xl border border-border bg-popover"
          >
            <div className="flex flex-col gap-6 p-5 lg:flex-row lg:items-stretch lg:gap-0 lg:p-6">
              {PRODUCTS_MEGA_MENU.map((category, index) => (
                <MegaMenuColumn
                  key={category.id}
                  category={category}
                  index={index}
                  onNavigate={onClose}
                />
              ))}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

interface MobileProductsMenuProps {
  onNavigate: () => void;
}

export function MobileProductsMenu({ onNavigate }: MobileProductsMenuProps) {
  const [expanded, setExpanded] = React.useState(false);
  const [openCategoryId, setOpenCategoryId] = React.useState<string | null>(
    "plan"
  );

  return (
    <div>
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
      >
        <span>Product</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted-foreground transition-transform duration-200",
            expanded && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="overflow-hidden pl-2"
          >
            <div className="space-y-1 py-1.5">
              {PRODUCTS_MEGA_MENU.map((category) => {
                const isCatOpen = openCategoryId === category.id;
                return (
                  <div
                    key={category.id}
                    className="rounded-xl border border-border/60 bg-background/50"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenCategoryId(isCatOpen ? null : category.id)
                      }
                      aria-expanded={isCatOpen}
                      className="flex w-full items-center justify-between px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-primary cursor-pointer"
                    >
                      <span>{category.heading}</span>
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 transition-transform duration-200",
                          isCatOpen && "rotate-180"
                        )}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isCatOpen ? (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-0.5 px-1.5 pb-2">
                            {category.items.map((item) => {
                              const Icon = item.icon;
                              return (
                                <Link
                                  key={item.title}
                                  href={item.href}
                                  onClick={onNavigate}
                                  className="flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors hover:bg-muted"
                                >
                                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                  <div className="min-w-0 leading-snug">
                                    <p className="text-sm font-medium text-foreground">
                                      {item.title}
                                    </p>
                                    <p className="text-[11px] text-muted-foreground">
                                      {item.description}
                                    </p>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
