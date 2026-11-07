import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Application, ApplicationStatus } from "@/types/database";
import { sanitizeSearch, toNull } from "@/lib/utils";
import type { ApplicationValues } from "@/lib/validations/application";
import { getOrCreateCompany } from "./companies";
import { assertOk, ServiceError } from "./errors";

const SELECT = "*, company:companies(id,name)";

export const SORTABLE = ["created_at", "applied_on", "role", "status", "salary_max"] as const;
export type SortKey = (typeof SORTABLE)[number];

export interface ApplicationFilters {
  q?: string;
  status?: ApplicationStatus | "all";
  source?: string;
  sort?: SortKey;
  dir?: "asc" | "desc";
}

export async function listApplications(supabase: SupabaseClient, f: ApplicationFilters = {}): Promise<Application[]> {
  let query = supabase.from("applications").select(SELECT);

  if (f.status && f.status !== "all") query = query.eq("status", f.status);
  if (f.source) query = query.eq("source", f.source);

  const term = sanitizeSearch(f.q ?? "");
  if (term) {
    // Match on role OR company name (company filter resolved first because PostgREST can't OR across tables).
    const { data: cos } = await supabase.from("companies").select("id").ilike("name", `%${term}%`).limit(100);
    const ids = (cos ?? []).map((c) => c.id as string);
    const parts = [`role.ilike.%${term}%`];
    if (ids.length) parts.push(`company_id.in.(${ids.join(",")})`);
    query = query.or(parts.join(","));
  }

  const sort = f.sort && SORTABLE.includes(f.sort) ? f.sort : "created_at";
  query = query.order(sort, { ascending: f.dir === "asc", nullsFirst: false }).order("created_at", { ascending: false });

  const { data, error } = await query.limit(500);
  assertOk(error);
  return (data ?? []) as unknown as Application[];
}

export async function getApplication(supabase: SupabaseClient, id: string): Promise<Application | null> {
  const { data, error } = await supabase.from("applications").select(SELECT).eq("id", id).maybeSingle();
  assertOk(error);
  return (data as unknown as Application) ?? null;
}

export async function listBoard(supabase: SupabaseClient): Promise<Application[]> {
  const { data, error } = await supabase.from("applications").select(SELECT).order("position", { ascending: true }).limit(1000);
  assertOk(error);
  return (data ?? []) as unknown as Application[];
}

function toRow(values: ApplicationValues) {
  return {
    role: values.role.trim(),
    status: values.status,
    applied_on: toNull(values.applied_on),
    salary_min: values.salary_min ? Number(values.salary_min) : null,
    salary_max: values.salary_max ? Number(values.salary_max) : null,
    salary_currency: values.salary_currency,
    job_url: toNull(values.job_url),
    location: toNull(values.location),
    employment_type: toNull(values.employment_type),
    source: toNull(values.source),
    notes: toNull(values.notes),
  };
}

export async function createApplication(
  supabase: SupabaseClient, userId: string, values: ApplicationValues, opportunityId?: string,
): Promise<string> {
  const companyId = await getOrCreateCompany(supabase, userId, values.company_name);
  const { data, error } = await supabase
    .from("applications")
    .insert({ ...toRow(values), user_id: userId, company_id: companyId, opportunity_id: opportunityId ?? null, position: Date.now() })
    .select("id")
    .single();
  assertOk(error);
  return data!.id as string;
}

export async function updateApplication(supabase: SupabaseClient, userId: string, id: string, values: ApplicationValues) {
  const companyId = await getOrCreateCompany(supabase, userId, values.company_name);
  const { data, error } = await supabase
    .from("applications").update({ ...toRow(values), company_id: companyId }).eq("id", id).select("id").maybeSingle();
  assertOk(error);
  if (!data) throw new ServiceError("That application no longer exists.");
}

export async function moveApplication(supabase: SupabaseClient, id: string, status: ApplicationStatus, position: number) {
  const { data, error } = await supabase.from("applications").update({ status, position }).eq("id", id).select("id").maybeSingle();
  assertOk(error);
  if (!data) throw new ServiceError("That application no longer exists.");
}

export async function deleteApplication(supabase: SupabaseClient, id: string) {
  // Remove stored files first so no orphaned objects are left behind.
  const { data: docs } = await supabase.from("documents").select("storage_path").eq("application_id", id);
  const paths = (docs ?? []).map((d) => d.storage_path as string);
  if (paths.length) await supabase.storage.from("documents").remove(paths);
  const { error } = await supabase.from("applications").delete().eq("id", id);
  assertOk(error);
}

/** Distinct, non-empty sources the user has used — feeds the filter dropdowns. */
export async function listSources(supabase: SupabaseClient, table: "applications" | "opportunities"): Promise<string[]> {
  const { data } = await supabase.from(table).select("source").not("source", "is", null).limit(1000);
  return [...new Set((data ?? []).map((r) => (r.source as string).trim()).filter(Boolean))].sort();
}
