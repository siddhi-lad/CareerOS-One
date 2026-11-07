"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthPoint } from "@/lib/analytics";

/** Applications (black) vs interviews (indigo) per month — same two series as the Stitch chart. */
export function ActivityChart({ data }: { data: MonthPoint[] }) {
  const summary = data.map((d) => `${d.label}: ${d.applications} applications, ${d.interviews} interviews`).join("; ");
  return (
    <div role="img" aria-label={`Monthly activity. ${summary}`} className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} barGap={4}>
          <CartesianGrid vertical={false} stroke="#e8e6df" strokeDasharray="3 3" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#75777a" }} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#75777a" }} />
          <Tooltip
            cursor={{ fill: "#f4f3f1" }}
            contentStyle={{ borderRadius: 8, border: "1px solid #e8e6df", boxShadow: "none", fontSize: 12 }}
          />
          <Bar dataKey="applications" name="Applications" fill="#111315" radius={[2, 2, 0, 0]} maxBarSize={22} isAnimationActive={false} />
          <Bar dataKey="interviews" name="Interviews" fill="#4338ca" radius={[2, 2, 0, 0]} maxBarSize={22} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ChartLegend() {
  return (
    <div className="flex items-center gap-space-md font-body-sm text-body-sm text-on-surface-variant">
      <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#111315]" aria-hidden /> Applications</span>
      <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-status-indigo" aria-hidden /> Interviews</span>
    </div>
  );
}
