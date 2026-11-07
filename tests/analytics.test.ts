import assert from "node:assert/strict";
import { test } from "node:test";
import { avgDaysInStage, avgDaysToInterview, bySource, funnel, monthlyActivity, statusCounts, summarize, type AppRow, type HistoryRow } from "../src/lib/analytics";
import { positionFor } from "../src/lib/kanban-position";

const app = (id: string, status: AppRow["status"], extra: Partial<AppRow> = {}): AppRow => ({
  id, status, applied_on: "2026-10-10", created_at: "2026-10-10T00:00:00Z", source: null, ...extra,
});
const h = (application_id: string, to_status: HistoryRow["to_status"], created_at: string): HistoryRow => ({ application_id, to_status, created_at });

const apps = [
  app("a", "applied"), app("b", "interview", { source: "Referral" }), app("c", "offer", { source: "Referral" }),
  app("d", "rejected"), app("e", "wishlist", { applied_on: null }),
];
const history = [
  h("b", "applied", "2026-10-01T00:00:00Z"), h("b", "assessment", "2026-10-03T00:00:00Z"), h("b", "interview", "2026-10-05T00:00:00Z"),
  h("c", "applied", "2026-09-01T00:00:00Z"), h("c", "interview", "2026-09-11T00:00:00Z"), h("c", "offer", "2026-09-21T00:00:00Z"),
  h("d", "applied", "2026-10-02T00:00:00Z"), h("d", "assessment", "2026-10-04T00:00:00Z"), h("d", "rejected", "2026-10-06T00:00:00Z"),
];

test("statusCounts counts every status, including zeros", () => {
  assert.deepEqual(statusCounts(apps), { wishlist: 1, applied: 1, assessment: 0, interview: 1, offer: 1, rejected: 1 });
});

test("summarize excludes the untouched wishlist item from rates", () => {
  const s = summarize(apps, history);
  assert.equal(s.total, 5);
  assert.equal(s.submitted, 4);
  assert.equal(s.responseRate, 3 / 4); // b, c progressed; d rejected
  assert.equal(s.interviewRate, 2 / 4);
  assert.equal(s.offerRate, 1 / 4);
  assert.equal(s.rejectionRate, 1 / 4);
});

test("rates are null (not zero or fabricated) with no data", () => {
  const s = summarize([], []);
  assert.equal(s.responseRate, null);
  assert.equal(s.offerRate, null);
});

test("funnel uses furthest stage reached, so a rejected-after-assessment app still counts as assessed", () => {
  const f = funnel(apps, history);
  assert.deepEqual(f.map((x) => x.count), [4, 3, 2, 1]); // applied, assessment (b,c,d), interview (b,c), offer (c)
  assert.equal(f[0].rateFromPrevious, null);
  assert.equal(f[1].rateFromPrevious, 3 / 4);
  assert.equal(f[3].rateOfTotal, 1 / 4);
});

test("monthlyActivity buckets by month and ignores unapplied wishlist items", () => {
  const m = monthlyActivity(apps, history, 3, new Date("2026-10-20T00:00:00Z"));
  assert.deepEqual(m.map((x) => x.month), ["2026-08", "2026-09", "2026-10"]);
  assert.equal(m[2].applications, 4);
  assert.equal(m[1].interviews, 1); // c reached interview in Sept
  assert.equal(m[2].interviews, 1); // b in Oct
});

test("bySource groups, skips wishlist, and counts progress", () => {
  const s = bySource(apps, history);
  const ref = s.find((x) => x.source === "Referral")!;
  assert.deepEqual([ref.applications, ref.interviews, ref.offers], [2, 2, 1]);
  assert.equal(s.find((x) => x.source === "Not set")!.applications, 2);
});

test("avgDaysToInterview averages applied→interview gaps", () => {
  const r = avgDaysToInterview(history);
  assert.equal(r.sample, 2);
  assert.equal(r.days, (4 + 10) / 2);
  assert.deepEqual(avgDaysToInterview([]), { days: null, sample: 0 });
});

test("avgDaysInStage measures closed stages and only counts the open stage for current apps", () => {
  const d = avgDaysInStage(apps, history, new Date("2026-10-15T00:00:00Z"));
  // applied: b 2d, c 10d, d 2d  → 14/3
  assert.ok(Math.abs(d.applied! - 14 / 3) < 1e-9);
  assert.equal(d.wishlist, null);
  // interview: b open until now (10d), c closed after 10d
  assert.equal(d.interview, 10);
});

test("positionFor places before a card, at the end, or into an empty column", () => {
  const list = [{ id: "x", position: 10 }, { id: "y", position: 20 }];
  assert.equal(positionFor(list, "y"), 15);
  assert.equal(positionFor(list, "x"), 9);
  assert.equal(positionFor(list), 21);
  assert.ok(positionFor([]) > 1_000_000);
});

import { cn } from "../src/lib/utils/index";
test("cn keeps Stitch type tokens alongside colour classes (regression: tailwind-merge dropped text-label-md)", () => {
  assert.equal(cn("font-label-md text-label-md", "text-on-primary"), "font-label-md text-label-md text-on-primary");
  assert.equal(cn("text-body-sm", "text-body-md"), "text-body-md"); // real conflicts still resolve
  assert.equal(cn("text-on-surface", "text-primary"), "text-primary");
});

import { formatMoney, formatSalary } from "../src/lib/utils/index";
test("money formatting is plain and stable (no engine-dependent compact notation)", () => {
  assert.equal(formatMoney(125000, "USD"), "$125,000");
  assert.equal(formatSalary(90000, 120000, "USD"), "$90,000 – $120,000");
  assert.equal(formatSalary(null, null, "USD"), null);
  assert.equal(formatSalary(100000, 100000, "USD"), "$100,000");
});
