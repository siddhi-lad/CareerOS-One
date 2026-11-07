import {
  CalendarDays, ChartColumn, Inbox, KanbanSquare, LayoutDashboard, ListChecks, Settings, LifeBuoy, type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: "opportunities" | "calendar";
}

/** Route ↔ Stitch screen: see docs/MIGRATION_MAP.md. Order follows the original sidebar. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/opportunities", label: "Opportunities", icon: Inbox, badge: "opportunities" },
  { href: "/applications", label: "Applications", icon: ListChecks },
  { href: "/pipeline", label: "Pipeline", icon: KanbanSquare },
  { href: "/calendar", label: "Calendar", icon: CalendarDays, badge: "calendar" },
  { href: "/analytics", label: "Analytics", icon: ChartColumn },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/contact", label: "Contact & Support", icon: LifeBuoy },
];
