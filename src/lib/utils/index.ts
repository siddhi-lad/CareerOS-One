import { clsx, type ClassValue } from "clsx";
import { format, formatDistanceToNowStrict, isValid, parseISO } from "date-fns";
import { extendTailwindMerge } from "tailwind-merge";

/** Stitch type-scale token names (see globals.css). tailwind-merge must know them or it mistakes `text-label-md` for a colour. */
const TYPE_TOKENS = [
  "display-xl", "display-xl-mobile", "headline-lg", "headline-lg-mobile", "headline-md", "headline-sm",
  "title-md", "body-lg", "body-md", "body-sm", "label-md", "label-sm", "mono-meta",
];

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: TYPE_TOKENS }],
      "font-family": [{ font: TYPE_TOKENS }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Empty / whitespace-only strings become null so they store as SQL NULL. */
export function toNull(value: string | null | undefined): string | null {
  const v = value?.trim();
  return v ? v : null;
}

export function formatDate(value: string | null | undefined, pattern = "MMM d, yyyy"): string {
  if (!value) return "—";
  const d = parseISO(value);
  return isValid(d) ? format(d, pattern) : "—";
}

/** Formats a timestamp in a specific IANA timezone (server components don't know the browser's zone). */
export function formatInZone(value: string | null | undefined, timeZone = "UTC", opts: Intl.DateTimeFormatOptions): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat("en-US", { timeZone, ...opts }).format(d);
  } catch {
    return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...opts }).format(d);
  }
}

export function formatDateTime(value: string | null | undefined, timeZone = "UTC"): string {
  return formatInZone(value, timeZone, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

/** Calendar date (no time) of a timestamp in the given zone, e.g. "Nov 6, 2026". */
export function formatStampDate(value: string | null | undefined, timeZone = "UTC"): string {
  return formatInZone(value, timeZone, { month: "short", day: "numeric", year: "numeric" });
}

export function timeAgo(value: string | null | undefined): string {
  if (!value) return "—";
  const d = parseISO(value);
  return isValid(d) ? `${formatDistanceToNowStrict(d)} ago` : "—";
}

/**
 * Whole-unit currency, e.g. "$125,000". Deliberately avoids `notation: "compact"`: Node and browsers
 * disagree on its output ("$125.0K" vs "$125K"), which causes hydration mismatches.
 */
export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency} ${Math.round(amount)}`;
  }
}

export function formatSalary(min: number | null, max: number | null, currency: string): string | null {
  if (min == null && max == null) return null;
  if (min != null && max != null && min !== max) return `${formatMoney(min, currency)} – ${formatMoney(max, currency)}`;
  return formatMoney((min ?? max) as number, currency);
}

export function initials(name: string | null | undefined, fallback = "?"): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return fallback;
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export function formatBytes(bytes: number | null): string {
  if (bytes == null) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** Characters that are special in PostgREST filters / LIKE patterns are neutralised in user search input. */
export function sanitizeSearch(term: string): string {
  return term.replace(/[\\%_,()*]/g, " ").trim();
}
