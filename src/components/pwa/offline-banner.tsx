"use client";

import * as React from "react";
import { WifiOff } from "lucide-react";

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

/**
 * Displays a clear offline status banner when the browser loses connectivity.
 */
export function OfflineBanner() {
  const isOnline = React.useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true
  );

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-warning px-4 py-2 text-xs font-medium text-slate-950 shadow-sm"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>
        You are currently offline. Some actions require an active internet
        connection.
      </span>
    </div>
  );
}
