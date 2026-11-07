import { PageContainer } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";

/** Same frame as every page (title block + content), so route changes don't jump. */
export default function Loading() {
  return (
    <PageContainer>
      <div className="mb-space-lg space-y-2">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-gutter sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}
      </div>
      <Skeleton className="mt-gutter h-72" />
    </PageContainer>
  );
}
