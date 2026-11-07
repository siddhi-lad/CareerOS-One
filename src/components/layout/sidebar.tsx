import { LogOut } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";
import { initials } from "@/lib/utils";
import { Brand } from "./brand";
import { NavList, type NavCounts } from "./nav-list";

export function SidebarContent({
  counts, name, email, onNavigate,
}: { counts: NavCounts; name: string; email: string; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-space-md pb-space-md pt-space-md">
        <Brand />
      </div>
      <div className="flex-1 overflow-y-auto px-space-sm">
        <NavList counts={counts} onNavigate={onNavigate} />
      </div>
      <div className="border-t border-hairline p-space-sm">
        <div className="flex items-center gap-space-sm rounded-lg px-space-xs py-1.5">
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-container font-label-md text-label-md text-on-surface"
          >
            {initials(name || email)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-label-md text-label-md text-on-surface">{name || "Your account"}</p>
            <p className="truncate font-body-sm text-body-sm text-on-surface-variant">{email}</p>
          </div>
          <form action={signOutAction}>
            <button
              type="submit"
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-1.5 text-on-surface-variant transition-colors duration-150 hover:bg-surface-container hover:text-on-surface"
            >
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function Sidebar(props: Parameters<typeof SidebarContent>[0]) {
  return (
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 border-r border-hairline bg-surface lg:block">
      <SidebarContent {...props} />
    </aside>
  );
}
