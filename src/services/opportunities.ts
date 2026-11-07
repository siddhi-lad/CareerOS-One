import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { EmploymentType, Opportunity } from "@/types/database";
import { sanitizeSearch, toNull } from "@/lib/utils";
import type { OpportunityValues } from "@/lib/validations/opportunity";
import { getOrCreateCompany } from "./companies";
import { assertOk, ServiceError } from "./errors";

const SELECT = "*, company:companies(id,name)";

export interface OpportunityFilters {
  q?: string;
  source?: string;
  type?: EmploymentType | "all";
  status?: "saved" | "converted" | "archived" | "all";
}

export async function listOpportunities(supabase: SupabaseClient, f: OpportunityFilters = {}): Promise<Opportunity[]> {
  let query = supabase.from("opportunities").select(SELECT);
  query = f.status && f.status !== "all" ? query.eq("status", f.status) : query.neq("status", "archived");
  if (f.source) query = query.eq("source", f.source);
  if (f.type && f.type !== "all") query = query.eq("employment_type", f.type);

  const term = sanitizeSearch(f.q ?? "");
  if (term) {
    const { data: cos } = await supabase.from("companies").select("id").ilike("name", `%${term}%`).limit(100);
    const ids = (cos ?? []).map((c) => c.id as string);
    const parts = [`role.ilike.%${term}%`, `location.ilike.%${term}%`];
    if (ids.length) parts.push(`company_id.in.(${ids.join(",")})`);
    query = query.or(parts.join(","));
  }

  const { data, error } = await query.order("created_at", { ascending: false }).limit(500);
  assertOk(error);
  return (data ?? []) as unknown as Opportunity[];
}

export async function countSavedOpportunities(supabase: SupabaseClient): Promise<number> {
  const { count } = await supabase.from("opportunities").select("id", { count: "exact", head: true }).eq("status", "saved");
  return count ?? 0;
}

function toRow(v: OpportunityValues) {
  return {
    role: v.role.trim(),
    description: toNull(v.description),
    url: toNull(v.url),
    location: toNull(v.location),
    employment_type: toNull(v.employment_type),
    source: toNull(v.source),
  };
}

export async function createOpportunity(supabase: SupabaseClient, userId: string, v: OpportunityValues) {
  const companyId = await getOrCreateCompany(supabase, userId, v.company_name);
  const { error } = await supabase.from("opportunities").insert({ ...toRow(v), user_id: userId, company_id: companyId });
  assertOk(error);
}

export async function updateOpportunity(supabase: SupabaseClient, userId: string, id: string, v: OpportunityValues) {
  const companyId = await getOrCreateCompany(supabase, userId, v.company_name);
  const { data, error } = await supabase
    .from("opportunities").update({ ...toRow(v), company_id: companyId }).eq("id", id).select("id").maybeSingle();
  assertOk(error);
  if (!data) throw new ServiceError("That opportunity no longer exists.");
}

export async function deleteOpportunity(supabase: SupabaseClient, id: string) {
  const { error } = await supabase.from("opportunities").delete().eq("id", id);
  assertOk(error);
}

/**
 * Converts a saved opportunity into a wishlist application.
 * Idempotent: converting twice returns the application created the first time.
 */
export async function convertOpportunity(supabase: SupabaseClient, userId: string, id: string): Promise<string> {
  const { data: opp, error } = await supabase.from("opportunities").select("*").eq("id", id).maybeSingle();
  assertOk(error);
  if (!opp) throw new ServiceError("That opportunity no longer exists.");

  const { data: existing } = await supabase.from("applications").select("id").eq("opportunity_id", id).limit(1);
  if (existing?.length) return existing[0].id as string;

  const { data: app, error: insertError } = await supabase
    .from("applications")
    .insert({
      user_id: userId,
      company_id: opp.company_id,
      opportunity_id: opp.id,
      role: opp.role,
      status: "wishlist",
      job_url: opp.url,
      location: opp.location,
      employment_type: opp.employment_type,
      source: opp.source,
      notes: opp.description,
      position: Date.now(),
    })
    .select("id")
    .single();
  assertOk(insertError);

  const { error: updateError } = await supabase.from("opportunities").update({ status: "converted" }).eq("id", id);
  assertOk(updateError);
  return app!.id as string;
}
