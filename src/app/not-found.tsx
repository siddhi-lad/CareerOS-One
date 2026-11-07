import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-space-md px-margin-mobile text-center">
      <h1 className="font-headline-lg text-headline-lg text-primary">Page not found</h1>
      <p className="max-w-sm font-body-md text-body-md text-on-surface-variant">That page doesn't exist, or it was deleted.</p>
      <Button asChild variant="primary"><Link href="/dashboard">Back to dashboard</Link></Button>
    </main>
  );
}
