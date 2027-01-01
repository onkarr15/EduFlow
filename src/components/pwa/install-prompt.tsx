"use client";

import * as React from "react";
import { Download, Share, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/**
 * Smart PWA install prompt:
 * - Shows an Install button ONLY when the browser fires `beforeinstallprompt`.
 * - On iOS Safari (non-standalone), shows Share -> Add to Home Screen instructions.
 * - Never falsely displays an install button when unavailable or already installed.
 */
export function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    React.useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    if (isStandalone) return;

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    // Detect iOS Safari where beforeinstallprompt is not supported
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS/.test(ua);
    if (isIos && isSafari) {
      const raf = window.requestAnimationFrame(() => setShowIosHint(true));
      return () => {
        window.cancelAnimationFrame(raf);
        window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  if (dismissed || (!deferredPrompt && !showIosHint)) {
    return null;
  }

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  return (
    <div className="fixed bottom-20 right-4 z-40 w-[calc(100%-2rem)] max-w-xs lg:bottom-5">
      <Card className="relative p-4 shadow-lg border-primary/25">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss install prompt"
          className="absolute right-2.5 top-2.5 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        {deferredPrompt ? (
          <div className="space-y-3 pr-5">
            <div className="space-y-0.5">
              <p className="font-display text-sm font-semibold text-foreground">
                Install EduFlow
              </p>
              <p className="text-xs text-muted-foreground">
                Add EduFlow to your home screen for a faster standalone
                experience.
              </p>
            </div>
            <Button size="sm" className="w-full" onClick={handleInstall}>
              <Download className="h-4 w-4" />
              Install App
            </Button>
          </div>
        ) : (
          <div className="space-y-1.5 pr-5">
            <p className="font-display text-sm font-semibold text-foreground">
              Install EduFlow on iOS
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Tap the Safari <Share className="inline h-3.5 w-3.5 mx-0.5" />{" "}
              Share button, then select{" "}
              <strong className="text-foreground">Add to Home Screen</strong>.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
