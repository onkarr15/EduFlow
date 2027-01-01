"use client";

import * as React from "react";

const emptySubscribe = () => () => {};

/**
 * Returns true on the client after hydration and false during SSR,
 * without triggering cascading renders from setState inside useEffect.
 */
export function useMounted(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
