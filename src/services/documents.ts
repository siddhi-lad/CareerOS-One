import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { DocumentKind, DocumentRecord } from "@/types/database";
import { ALLOWED_DOCUMENT_TYPES, MAX_DOCUMENT_BYTES } from "@/lib/constants";
import { assertOk, ServiceError } from "./errors";

export async function listDocuments(supabase: SupabaseClient, applicationId?: string): Promise<DocumentRecord[]> {
  let q = supabase.from("documents").select("*");
  if (applicationId) q = q.eq("application_id", applicationId);
  const { data, error } = await q.order("created_at", { ascending: false }).limit(200);
  assertOk(error);
  return (data ?? []) as unknown as DocumentRecord[];
}

/**
 * Saves metadata for a file the browser already uploaded to Storage.
 * The path must live inside the caller's own folder — Storage RLS enforces the same on upload.
 */
export async function recordDocument(
  supabase: SupabaseClient, userId: string,
  v: { storage_path: string; file_name: string; mime_type: string; size_bytes: number; kind: DocumentKind; application_id?: string | null },
) {
  if (!v.storage_path.startsWith(`${userId}/`)) throw new ServiceError("Invalid file location.");
  if (!ALLOWED_DOCUMENT_TYPES.includes(v.mime_type)) throw new ServiceError("That file type isn't supported.");
  if (v.size_bytes > MAX_DOCUMENT_BYTES) throw new ServiceError("Files must be 10 MB or smaller.");
  const { error } = await supabase.from("documents").insert({ ...v, user_id: userId, application_id: v.application_id ?? null });
  if (error) {
    await supabase.storage.from("documents").remove([v.storage_path]); // don't leave an unreferenced file
    assertOk(error);
  }
}

export async function deleteDocument(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase.from("documents").select("storage_path").eq("id", id).maybeSingle();
  assertOk(error);
  if (!data) throw new ServiceError("That document no longer exists.");
  await supabase.storage.from("documents").remove([data.storage_path as string]);
  const { error: delError } = await supabase.from("documents").delete().eq("id", id);
  assertOk(delError);
}

/** Short-lived signed URL; ownership is checked by RLS on the metadata row and on the Storage object. */
export async function getSignedUrl(supabase: SupabaseClient, id: string): Promise<string> {
  const { data, error } = await supabase.from("documents").select("storage_path, file_name").eq("id", id).maybeSingle();
  assertOk(error);
  if (!data) throw new ServiceError("That document no longer exists.");
  const { data: signed, error: signError } = await supabase.storage
    .from("documents").createSignedUrl(data.storage_path as string, 60, { download: data.file_name as string });
  if (signError || !signed) throw new ServiceError("Couldn't open that file.");
  return signed.signedUrl;
}
