"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface FilterSelect {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  /** Value that means "no filter" — it is removed from the URL. */
  allValue?: string;
}

/**
 * URL-driven filters: state lives in the query string so views are shareable and
 * Server Components re-query on change. Search is debounced.
 */
export function FilterBar({ placeholder, selects }: { placeholder: string; selects: FilterSelect[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = React.useTransition();
  const [q, setQ] = React.useState(params.get("q") ?? "");
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  // Keep the input in sync when the URL changes elsewhere (e.g. header search, "Clear").
  const urlQ = params.get("q") ?? "";
  React.useEffect(() => setQ(urlQ), [urlQ]);

  const push = React.useCallback(
    (name: string, value: string, all = "") => {
      const next = new URLSearchParams(params.toString());
      if (!value || value === all) next.delete(name);
      else next.set(name, value);
      const qs = next.toString();
      startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    },
    [params, pathname, router],
  );

  const active = selects.some((s) => params.get(s.name) && params.get(s.name) !== (s.allValue ?? "")) || Boolean(urlQ);

  return (
    <div className="flex flex-col gap-space-sm md:flex-row md:items-center" role="search">
      <div className="relative md:w-72">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-[18px] -translate-y-1/2 text-outline" aria-hidden />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => push("q", e.target.value.trim()), 300);
          }}
          type="search"
          aria-label={placeholder}
          placeholder={placeholder}
          className="h-[38px] w-full rounded-lg border border-[#e2e8f0] bg-surface-container-lowest pl-9 pr-3 font-body-md text-body-md placeholder:text-outline transition-colors duration-150 hover:border-hairline-strong focus-visible:border-primary focus-visible:outline-[1.5px] focus-visible:outline-offset-0"
        />
      </div>
      <div className="flex flex-wrap gap-space-sm">
        {selects.map((s) => (
          <Select
            key={s.name}
            aria-label={s.label}
            value={params.get(s.name) ?? s.allValue ?? ""}
            onChange={(e) => push(s.name, e.target.value, s.allValue ?? "")}
            className="w-auto min-w-36"
          >
            {s.options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
        ))}
        {active && (
          <Button variant="ghost" onClick={() => { setQ(""); startTransition(() => router.replace(pathname, { scroll: false })); }}>
            <X className="size-4" aria-hidden /> Clear
          </Button>
        )}
      </div>
    </div>
  );
}
