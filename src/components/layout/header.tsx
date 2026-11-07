"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Menu, Plus, Search } from "lucide-react";
import { ApplicationFormDialog } from "@/components/applications/application-form-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarContent } from "./sidebar";
import type { NavCounts } from "./nav-list";

export interface HeaderReminder {
  id: string;
  title: string;
  /** Pre-formatted on the server in the user's timezone. */
  label: string;
  overdue: boolean;
}

export function Header({
  counts, reminders, defaultCurrency, name, email,
}: { counts: NavCounts; reminders: HeaderReminder[]; defaultCurrency: string; name: string; email: string }) {
  const router = useRouter();
  const searchRef = React.useRef<HTMLInputElement>(null);
  const [navOpen, setNavOpen] = React.useState(false);
  const [addOpen, setAddOpen] = React.useState(false);
  const overdue = reminders.filter((r) => r.overdue).length;

  // ⌘K / Ctrl+K focuses search.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    router.push(q ? `/applications?q=${encodeURIComponent(q)}` : "/applications");
  }

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-space-md border-b border-hairline bg-surface px-margin-mobile md:px-margin">
      <div className="flex min-w-0 items-center gap-space-sm">
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" onClick={() => setNavOpen(true)}>
          <Menu className="size-5" />
        </Button>
        <form onSubmit={onSearch} role="search" className="relative hidden w-72 sm:block xl:w-96">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-[18px] -translate-y-1/2 text-outline" aria-hidden />
          <input
            ref={searchRef}
            name="q"
            type="search"
            aria-label="Search applications"
            placeholder="Search applications"
            className="h-[38px] w-full rounded-lg border border-hairline bg-surface-container-lowest pl-9 pr-12 font-body-sm text-body-sm text-on-surface placeholder:text-outline transition-colors duration-150 hover:border-hairline-strong focus-visible:border-primary focus-visible:outline-[1.5px] focus-visible:outline-offset-0"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded bg-surface-container px-1.5 py-0.5 font-mono-meta text-mono-meta text-outline">⌘K</kbd>
        </form>
      </div>

      <div className="flex items-center gap-space-sm">
        <Button variant="primary" onClick={() => setAddOpen(true)}>
          <Plus className="size-4" aria-hidden />
          <span className="hidden sm:inline">Add application</span>
          <span className="sm:hidden">Add</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" aria-label={overdue ? `Reminders, ${overdue} overdue` : "Reminders"} className="relative">
              <Bell className="size-5 text-on-surface-variant" />
              {overdue > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-error" aria-hidden />}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-80">
            <DropdownMenuLabel>{reminders.length ? "Upcoming reminders" : "No open reminders"}</DropdownMenuLabel>
            {reminders.map((r) => (
              <DropdownMenuItem key={r.id} asChild>
                <Link href="/calendar" className="flex-col !items-start gap-0.5">
                  <span className="line-clamp-1">{r.title}</span>
                  <span className={r.overdue ? "font-body-sm text-body-sm text-status-rose" : "font-body-sm text-body-sm text-on-surface-variant"}>
                    {r.overdue ? "Overdue · " : ""}{r.label}
                  </span>
                </Link>
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem asChild>
              <Link href="/calendar" className="text-status-indigo">Open calendar</Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ApplicationFormDialog open={addOpen} onOpenChange={setAddOpen} defaultCurrency={defaultCurrency} />

      <Dialog open={navOpen} onOpenChange={setNavOpen}>
        <DialogContent
          title="Menu"
          hideTitle
          className="left-0 top-0 h-dvh max-h-dvh w-72 max-w-[85vw] translate-x-0 translate-y-0 rounded-none border-y-0 border-l-0 [&>div:last-child]:h-full [&>div:last-child]:overflow-hidden [&>div:last-child]:p-0"
        >
          <SidebarContent counts={counts} name={name} email={email} onNavigate={() => setNavOpen(false)} />
        </DialogContent>
      </Dialog>
    </header>
  );
}
