"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { syncTimezoneAction } from "@/app/actions/timezone";

/** Renders nothing. Runs once for profiles still on the default UTC zone. */
export function TimezoneSync({ current }: { current: string }) {
  const router = useRouter();
  React.useEffect(() => {
    if (current !== "UTC") return;
    const browser = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (browser && browser !== "UTC") syncTimezoneAction(browser).then(() => router.refresh());
  }, [current, router]);
  return null;
}
