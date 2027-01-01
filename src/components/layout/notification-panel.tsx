"use client";

import * as React from "react";
import { Bell, BellRing, Check, CheckCheck, Inbox, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface NotificationRow {
  id: string;
  title: string;
  message: string;
  notificationType: string;
  isRead: boolean;
  createdAt: string;
}

export function NotificationPanel({ className }: { className?: string }) {
  const [open, setOpen] = React.useState(false);
  const [items, setItems] = React.useState<NotificationRow[]>([]);
  const [unreadCount, setUnreadCount] = React.useState(0);

  const loadNotifications = React.useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        notifications: NotificationRow[];
        unreadCount: number;
      };
      setItems(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // Ignore transient errors
    }
  }, []);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) void loadNotifications();
  };

  const markAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const markRead = async (id: string) => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const deleteNotification = async (id: string) => {
    await fetch(`/api/notifications?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setItems((prev) => prev.filter((n) => n.id !== id));
    void loadNotifications();
  };

  const enableBrowserAlerts = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      toast.info("Browser notifications are unavailable here.");
      return;
    }
    const perm = await Notification.requestPermission();
    toast.info(
      perm === "granted"
        ? "Browser notifications enabled!"
        : "Notification permission declined."
    );
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className={cn("relative text-muted-foreground hover:text-foreground", className)}
          aria-label="Open notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 ? (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <h4 className="font-display text-sm font-semibold text-foreground">
              Notifications
            </h4>
            <Badge variant={unreadCount > 0 ? "default" : "muted"} className="text-[11px]">
              {unreadCount} new
            </Badge>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs text-primary"
              onClick={enableBrowserAlerts}
              title="Enable browser alerts"
            >
              <BellRing className="h-3.5 w-3.5" />
            </Button>
            {unreadCount > 0 ? (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={markAllRead}
              >
                <CheckCheck className="h-3.5 w-3.5" />
              </Button>
            ) : null}
          </div>
        </div>
        <Separator />
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-9 text-center">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <Inbox className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-foreground">
              You&apos;re all caught up
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Deadlines, streaks, and Study Circle updates appear here.
            </p>
          </div>
        ) : (
          <ul className="max-h-72 divide-y divide-border overflow-y-auto">
            {items.map((n) => (
              <li
                key={n.id}
                className={cn(
                  "flex items-start justify-between gap-2 px-4 py-3 text-xs",
                  !n.isRead && "bg-primary-soft/30"
                )}
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="font-semibold text-foreground">{n.title}</p>
                  <p className="text-muted-foreground leading-snug">{n.message}</p>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  {!n.isRead ? (
                    <button
                      type="button"
                      onClick={() => void markRead(n.id)}
                      className="rounded p-1 text-primary hover:bg-muted cursor-pointer"
                      aria-label="Mark read"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => void deleteNotification(n.id)}
                    className="rounded p-1 text-muted-foreground hover:text-destructive cursor-pointer"
                    aria-label="Delete notification"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
