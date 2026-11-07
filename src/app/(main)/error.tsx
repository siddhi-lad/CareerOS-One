"use client";

import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/layout/page-header";

export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <PageContainer>
      <div className="mx-auto mt-space-xl flex max-w-md flex-col items-center gap-space-sm text-center">
        <h1 className="font-headline-md text-headline-md text-primary">Something went wrong</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          We couldn't load this page. Your data is safe — try again, and if it keeps happening check your connection.
        </p>
        {error.digest && <p className="font-mono-meta text-mono-meta text-outline">Ref: {error.digest}</p>}
        <Button variant="primary" onClick={reset}>Try again</Button>
      </div>
    </PageContainer>
  );
}
