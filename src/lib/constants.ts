import type { ApplicationStatus, DocumentKind, EmploymentType, EventType } from "@/types/database";

export const STATUSES: ApplicationStatus[] = ["wishlist", "applied", "assessment", "interview", "offer", "rejected"];

/** One source of truth for stage labels and badge styling, used by every module. */
export const STATUS_META: Record<ApplicationStatus, { label: string; badge: string; dot: string }> = {
  wishlist:   { label: "Wishlist",   badge: "bg-surface-container text-on-surface-variant border-hairline",           dot: "bg-outline" },
  applied:    { label: "Applied",    badge: "bg-status-indigo-bg text-status-indigo border-status-indigo-line",       dot: "bg-status-indigo" },
  assessment: { label: "Assessment", badge: "bg-status-amber-bg text-status-amber border-status-amber-line",          dot: "bg-status-amber" },
  interview:  { label: "Interview",  badge: "bg-status-emerald-bg text-status-emerald border-status-emerald-line",    dot: "bg-status-emerald" },
  offer:      { label: "Offer",      badge: "bg-status-emerald text-on-primary border-status-emerald",                dot: "bg-status-emerald" },
  rejected:   { label: "Rejected",   badge: "bg-status-rose-bg text-status-rose border-status-rose-line",             dot: "bg-status-rose" },
};

export const EMPLOYMENT_TYPES: { value: EmploymentType; label: string }[] = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
  { value: "freelance", label: "Freelance" },
  { value: "other", label: "Other" },
];

export const SOURCE_SUGGESTIONS = ["LinkedIn", "Company site", "Referral", "Recruiter", "Job board", "Networking"];

export const EVENT_TYPES: { value: Exclude<EventType, "status_change" | "note">; label: string; dot: string }[] = [
  { value: "interview",  label: "Interview",  dot: "bg-status-emerald" },
  { value: "assessment", label: "Assessment", dot: "bg-status-amber" },
  { value: "deadline",   label: "Deadline",   dot: "bg-status-rose" },
  { value: "follow_up",  label: "Follow-up",  dot: "bg-status-indigo" },
  { value: "offer",      label: "Offer",      dot: "bg-status-emerald" },
  { value: "other",      label: "Other",      dot: "bg-outline" },
];

export const EVENT_DOT: Record<string, string> = Object.fromEntries(EVENT_TYPES.map((t) => [t.value, t.dot]));
export const EVENT_LABEL: Record<string, string> = Object.fromEntries(EVENT_TYPES.map((t) => [t.value, t.label]));

export const DOCUMENT_KINDS: { value: DocumentKind; label: string }[] = [
  { value: "resume", label: "Resume" },
  { value: "cover_letter", label: "Cover letter" },
  { value: "other", label: "Other" },
];

export const CURRENCIES = ["USD", "EUR", "GBP", "INR", "CAD", "AUD", "SGD", "AED"];

export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
export const ALLOWED_DOCUMENT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "image/png",
  "image/jpeg",
];
