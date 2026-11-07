import Link from "next/link";
import { cn } from "@/lib/utils";

/** The Stitch "Kanban view / Ledger view" switch, now a real link between /pipeline and /applications. */
export function ViewToggle({ active }: { active: "board" | "list" }) {
  const items = [
    { key: "board", href: "/pipeline", label: "Board" },
    { key: "list", href: "/applications", label: "List" },
  ] as const;
  return (
    <div className="inline-flex rounded-lg border border-hairline bg-surface-container-low p-1" role="group" aria-label="View">
      {items.map((i) => (
        <Link
          key={i.key}
          href={i.href}
          aria-current={active === i.key ? "page" : undefined}
          className={cn(
            "rounded-lg px-space-md py-1.5 font-label-md text-label-md transition-colors duration-150",
            active === i.key ? "bg-surface-container-lowest text-primary shadow-[0_1px_2px_rgba(17,19,21,0.05)]" : "text-on-surface-variant hover:text-on-surface",
          )}
        >
          {i.label}
        </Link>
      ))}
    </div>
  );
}
