"use client";

import * as React from "react";

/**
 * Safely registers the EduFlow service worker in production/supported browsers.
 */
export function PwaRegister() {
  React.useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      process.env.NODE_ENV !== "production"
    ) {
      return;
    }

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .catch((error) => {
        console.warn("Service worker registration skipped:", error);
      });
  }, []);

  return null;
}
