/**
 * Timezone-aware date helpers for EduFlow dashboard aggregations.
 */

export function getSafeTimezone(tz?: string | null): string {
  if (!tz) return "UTC";
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

/**
 * Returns YYYY-MM-DD for a Date formatted in the specified IANA timezone.
 */
export function formatDateKeyInTimezone(date: Date, timezone: string): string {
  const safeTz = getSafeTimezone(timezone);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: safeTz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

/**
 * Returns the greeting string for a given 24-hour local hour:
 * - 05:00–11:59 -> Good Morning
 * - 12:00–16:59 -> Good Afternoon
 * - 17:00–20:59 -> Good Evening
 * - 21:00–04:59 -> Hello
 */
export function getGreetingForHour(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  if (normalized >= 5 && normalized < 12) return "Good Morning";
  if (normalized >= 12 && normalized < 17) return "Good Afternoon";
  if (normalized >= 17 && normalized < 21) return "Good Evening";
  return "Hello";
}

/**
 * Returns the greeting string based on the local hour in the user's timezone.
 */
export function getGreetingForTimezone(timezone: string, now = new Date()): string {
  const safeTz = getSafeTimezone(timezone);
  const hourStr = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    hour: "numeric",
    hour12: false,
  }).format(now);
  const hour = Number.parseInt(hourStr, 10);

  return getGreetingForHour(hour);
}

/**
 * Formats a friendly full date string in the user's timezone.
 */
export function formatDisplayDate(timezone: string, now = new Date()): string {
  const safeTz = getSafeTimezone(timezone);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(now);
}

/**
 * Returns an ordered array of the last `days` YYYY-MM-DD keys ending today in timezone.
 */
export function getLastNDatesInTimezone(
  days: number,
  timezone: string,
  now = new Date()
): Array<{ dateKey: string; shortLabel: string }> {
  const safeTz = getSafeTimezone(timezone);
  const result: Array<{ dateKey: string; shortLabel: string }> = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86_400_000);
    const dateKey = formatDateKeyInTimezone(d, safeTz);
    const shortLabel = new Intl.DateTimeFormat("en-US", {
      timeZone: safeTz,
      weekday: "short",
    }).format(d);
    result.push({ dateKey, shortLabel });
  }

  return result;
}

/**
 * Formats minutes as "Xh Ym" or "Ym" or "0h 00m".
 */
export function formatMinutesToHours(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `0h ${String(mins).padStart(2, "0")}m`;
  return `${hrs}h ${String(mins).padStart(2, "0")}m`;
}
