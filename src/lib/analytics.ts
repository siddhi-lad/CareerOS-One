import { STATUSES } from "./constants";
import type { ApplicationStatus } from "@/types/database";

/**
 * Pure analytics maths — no database or React imports so it can be unit-tested.
 * Every figure is derived from the user's real rows; nothing is estimated or seeded.
 */

export interface AppRow {
  id: string;
  status: ApplicationStatus;
  applied_on: string | null;
  created_at: string;
  source: string | null;
}

export interface HistoryRow {
  application_id: string | null;
  to_status: ApplicationStatus | null;
  created_at: string;
}

/** Stages ordered by progression. 'rejected' is a terminal branch, not a stage on the path. */
const PATH: ApplicationStatus[] = ["applied", "assessment", "interview", "offer"];
const RANK: Record<ApplicationStatus, number> = { wishlist: 0, applied: 1, assessment: 2, interview: 3, offer: 4, rejected: -1 };

export function statusCounts(apps: Pick<AppRow, "status">[]): Record<ApplicationStatus, number> {
  const out = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<ApplicationStatus, number>;
  for (const a of apps) out[a.status] += 1;
  return out;
}

/** The furthest forward stage each application has reached, from history plus its current status. */
export function highestStageReached(apps: AppRow[], history: HistoryRow[]): Map<string, number> {
  const best = new Map<string, number>();
  for (const a of apps) best.set(a.id, Math.max(RANK[a.status], 0));
  for (const h of history) {
    if (!h.application_id || !h.to_status) continue;
    const r = RANK[h.to_status];
    if (r > (best.get(h.application_id) ?? 0)) best.set(h.application_id, r);
  }
  return best;
}

export interface FunnelStep {
  status: ApplicationStatus;
  count: number;
  /** Share of the previous step that reached this one (null for the first step or when previous is 0). */
  rateFromPrevious: number | null;
  /** Share of all submitted applications that reached this step. */
  rateOfTotal: number | null;
}

/** Funnel over submitted applications (everything past the wishlist). */
export function funnel(apps: AppRow[], history: HistoryRow[]): FunnelStep[] {
  const reached = highestStageReached(apps, history);
  const submitted = apps.filter((a) => a.status !== "wishlist" || (reached.get(a.id) ?? 0) >= 1);
  const counts = PATH.map((s) => submitted.filter((a) => (reached.get(a.id) ?? 0) >= RANK[s]).length);
  return PATH.map((status, i) => ({
    status,
    count: counts[i],
    rateFromPrevious: i === 0 || counts[i - 1] === 0 ? null : counts[i] / counts[i - 1],
    rateOfTotal: counts[0] === 0 ? null : counts[i] / counts[0],
  }));
}

export interface Summary {
  total: number;
  submitted: number;
  active: number;
  /** Applications that progressed beyond "applied" or were rejected, over all submitted. */
  responseRate: number | null;
  interviewRate: number | null;
  offerRate: number | null;
  rejectionRate: number | null;
}

export function summarize(apps: AppRow[], history: HistoryRow[]): Summary {
  const reached = highestStageReached(apps, history);
  const submitted = apps.filter((a) => a.status !== "wishlist" || (reached.get(a.id) ?? 0) >= 1);
  const n = submitted.length;
  const responded = submitted.filter((a) => a.status === "rejected" || (reached.get(a.id) ?? 0) >= RANK.assessment).length;
  const interviewed = submitted.filter((a) => (reached.get(a.id) ?? 0) >= RANK.interview).length;
  const offered = submitted.filter((a) => (reached.get(a.id) ?? 0) >= RANK.offer).length;
  const rejected = submitted.filter((a) => a.status === "rejected").length;
  const rate = (x: number) => (n === 0 ? null : x / n);
  return {
    total: apps.length,
    submitted: n,
    active: apps.filter((a) => a.status !== "rejected" && a.status !== "offer" && a.status !== "wishlist").length,
    responseRate: rate(responded),
    interviewRate: rate(interviewed),
    offerRate: rate(offered),
    rejectionRate: rate(rejected),
  };
}

export interface MonthPoint { month: string; label: string; applications: number; interviews: number }

/** Last `months` calendar months (UTC) ending at `now`, with applications submitted and interview-stage entries. */
export function monthlyActivity(apps: AppRow[], history: HistoryRow[], months = 6, now = new Date()): MonthPoint[] {
  const keyOf = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  const points: MonthPoint[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    points.push({ month: keyOf(d), label: d.toLocaleString("en", { month: "short", timeZone: "UTC" }), applications: 0, interviews: 0 });
  }
  const idx = new Map(points.map((p) => [p.month, p]));
  for (const a of apps) {
    if (a.status === "wishlist" && !a.applied_on) continue;
    const when = a.applied_on ?? a.created_at.slice(0, 10);
    const p = idx.get(when.slice(0, 7));
    if (p) p.applications += 1;
  }
  const firstInterview = new Map<string, string>();
  for (const h of history) {
    if (h.to_status !== "interview" || !h.application_id) continue;
    const prev = firstInterview.get(h.application_id);
    if (!prev || h.created_at < prev) firstInterview.set(h.application_id, h.created_at);
  }
  for (const when of firstInterview.values()) {
    const p = idx.get(when.slice(0, 7));
    if (p) p.interviews += 1;
  }
  return points;
}

export interface SourceStat { source: string; applications: number; interviews: number; offers: number }

export function bySource(apps: AppRow[], history: HistoryRow[]): SourceStat[] {
  const reached = highestStageReached(apps, history);
  const map = new Map<string, SourceStat>();
  for (const a of apps) {
    if (a.status === "wishlist") continue;
    const key = a.source?.trim() || "Not set";
    const s = map.get(key) ?? { source: key, applications: 0, interviews: 0, offers: 0 };
    s.applications += 1;
    if ((reached.get(a.id) ?? 0) >= RANK.interview) s.interviews += 1;
    if ((reached.get(a.id) ?? 0) >= RANK.offer) s.offers += 1;
    map.set(key, s);
  }
  return [...map.values()].sort((a, b) => b.applications - a.applications);
}

/** Average whole days between entering `applied` and first reaching `interview`, or null with no data. */
export function avgDaysToInterview(history: HistoryRow[]): { days: number | null; sample: number } {
  const applied = new Map<string, string>();
  const interview = new Map<string, string>();
  for (const h of history) {
    if (!h.application_id) continue;
    if (h.to_status === "applied") applied.set(h.application_id, h.created_at);
    if (h.to_status === "interview" && !interview.has(h.application_id)) interview.set(h.application_id, h.created_at);
  }
  const gaps: number[] = [];
  for (const [id, t] of interview) {
    const a = applied.get(id);
    if (a) gaps.push((Date.parse(t) - Date.parse(a)) / 86_400_000);
  }
  if (!gaps.length) return { days: null, sample: 0 };
  return { days: gaps.reduce((x, y) => x + y, 0) / gaps.length, sample: gaps.length };
}

export const pct = (v: number | null) => (v == null ? "—" : `${Math.round(v * 100)}%`);

/** Charts and rates are only shown once there is enough data to mean something. */
export const MIN_SAMPLE = 5;

/**
 * Average days applications have spent in each stage, from the status-change history
 * (open stages count up to `now`). Stages nobody has visited are null.
 */
export function avgDaysInStage(apps: AppRow[], history: HistoryRow[], now = new Date()): Record<ApplicationStatus, number | null> {
  const byApp = new Map<string, HistoryRow[]>();
  for (const h of history) {
    if (!h.application_id || !h.to_status) continue;
    byApp.set(h.application_id, [...(byApp.get(h.application_id) ?? []), h]);
  }
  const current = new Map(apps.map((a) => [a.id, a.status]));
  const total = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<ApplicationStatus, number>;
  const visits = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<ApplicationStatus, number>;
  for (const [id, rows] of byApp) {
    rows.sort((a, b) => a.created_at.localeCompare(b.created_at));
    rows.forEach((row, i) => {
      const start = Date.parse(row.created_at);
      const next = rows[i + 1];
      // The final stage is "open" only while the application is still in it.
      if (!next && current.get(id) !== row.to_status) return;
      const end = next ? Date.parse(next.created_at) : now.getTime();
      total[row.to_status!] += Math.max(0, end - start) / 86_400_000;
      visits[row.to_status!] += 1;
    });
  }
  return Object.fromEntries(STATUSES.map((s) => [s, visits[s] ? total[s] / visits[s] : null])) as Record<ApplicationStatus, number | null>;
}
