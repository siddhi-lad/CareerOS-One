import Link from "next/link";
import { KanbanBoard } from "@/components/pipeline/kanban-board";
import { PageContainer, PageHeader } from "@/components/layout/page-header";
import { ViewToggle } from "@/components/layout/view-toggle";
import { Button } from "@/components/ui/button";
import { pageContext } from "@/lib/page-context";
import { listBoard } from "@/services/applications";

export const metadata = { title: "Pipeline" };

export default async function PipelinePage() {
  const { supabase, prefs } = await pageContext();
  const applications = await listBoard(supabase);
  return (
    <PageContainer wide>
      <PageHeader
        title="Pipeline"
        description="Drag a card to a new stage — changes save automatically."
        actions={
          <>
            <Button asChild variant="ghost"><Link href="/pipeline/stages">Stage overview</Link></Button>
            <ViewToggle active="board" />
          </>
        }
      />
      <KanbanBoard initial={applications} defaultCurrency={prefs.default_currency} />
    </PageContainer>
  );
}
