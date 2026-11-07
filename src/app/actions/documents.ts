"use server";

import { z } from "zod";
import { authed, fail, parse, refresh, type ActionResult } from "@/lib/action-helpers";
import { deleteDocument, getSignedUrl, recordDocument } from "@/services/documents";
import type { DocumentKind } from "@/types/database";

const recordSchema = z.object({
  storage_path: z.string().min(3).max(500),
  file_name: z.string().trim().min(1).max(255),
  mime_type: z.string().min(1).max(120),
  size_bytes: z.number().int().nonnegative(),
  kind: z.enum(["resume", "cover_letter", "other"]),
  application_id: z.string().uuid().nullable().optional(),
});

/** Called after the browser uploads straight to Storage (keeps large files off the Vercel function). */
export async function recordDocumentAction(input: unknown): Promise<ActionResult> {
  const p = parse(recordSchema, input);
  if (!p.ok) return p.result;
  try {
    const { supabase, user } = await authed();
    await recordDocument(supabase, user.id, { ...p.data, kind: p.data.kind as DocumentKind });
    refresh();
    return { ok: true, message: "Document uploaded" };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteDocumentAction(id: string): Promise<ActionResult> {
  try {
    const { supabase } = await authed();
    await deleteDocument(supabase, id);
    refresh();
    return { ok: true, message: "Document deleted" };
  } catch (e) {
    return fail(e);
  }
}

export async function getDocumentUrlAction(id: string): Promise<ActionResult<{ url: string }>> {
  try {
    const { supabase } = await authed();
    return { ok: true, data: { url: await getSignedUrl(supabase, id) } };
  } catch (e) {
    return fail(e);
  }
}
