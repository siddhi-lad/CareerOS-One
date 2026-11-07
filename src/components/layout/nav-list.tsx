"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-config";

export interface NavCounts {
  savedOpportunities: number;
  dueToday: number;
}

/**
 * One active-state style for every route: a soft neutral pill.
 * (Stitch styled the active item differently on each page and misaligned "Dashboard".)
 */
export function NavList({ counts, onNavigate }: { counts: NavCounts; onNavigate?: () => void }) {
  const pathname = usePathname();
  // "/pipeline/stages" belongs to Pipeline; "/applications/[id]" belongs to Applications.
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav aria-label="Main" className="flex flex-col gap-0.5">
      {NAV_ITEMS.map(({ href, label, icon: Icon, badge }) => {
        const active = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center justify-between rounded-lg px-space-sm py-2 font-label-md text-label-md transition-colors duration-150",
              active ? "bg-surface-container text-primary" : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface",
            )}
          >
            <span className="flex items-center gap-space-sm">
              <Icon className="size-[18px]" strokeWidth={active ? 2 : 1.75} aria-hidden />
              {label}
            </span>
            {badge === "opportunities" && counts.savedOpportunities > 0 && (
              <span className="rounded-full bg-secondary-fixed px-1.5 py-0.5 font-mono-meta text-mono-meta text-on-secondary-fixed">
                {counts.savedOpportunities}
              </span>
            )}
            {badge === "calendar" && counts.dueToday > 0 && (
              <span className="size-1.5 rounded-full bg-secondary" aria-label={`${counts.dueToday} due today`} />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
