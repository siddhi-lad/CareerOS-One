// Row types mirroring supabase/migrations. Regenerate with `supabase gen types` if the schema evolves.

export type ApplicationStatus = "wishlist" | "applied" | "assessment" | "interview" | "offer" | "rejected";
export type OpportunityStatus = "saved" | "converted" | "archived";
export type EmploymentType = "full_time" | "part_time" | "contract" | "internship" | "freelance" | "other";
export type EventType =
  | "status_change" | "note" | "interview" | "assessment" | "deadline" | "follow_up" | "offer" | "other";
export type DocumentKind = "resume" | "cover_letter" | "other";

export interface Profile {
  id: string;
  full_name: string | null;
  headline: string | null;
  location: string | null;
  bio: string | null;
  timezone: string;
  preferences: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  user_id: string;
  name: string;
  website: string | null;
  notes: string | null;
}

export interface Opportunity {
  id: string;
  user_id: string;
  company_id: string;
  role: string;
  description: string | null;
  url: string | null;
  location: string | null;
  employment_type: EmploymentType | null;
  source: string | null;
  status: OpportunityStatus;
  created_at: string;
  updated_at: string;
  company: Pick<Company, "id" | "name"> | null;
}

export interface Application {
  id: string;
  user_id: string;
  company_id: string;
  opportunity_id: string | null;
  role: string;
  status: ApplicationStatus;
  applied_on: string | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  job_url: string | null;
  location: string | null;
  employment_type: EmploymentType | null;
  source: string | null;
  notes: string | null;
  position: number;
  created_at: string;
  updated_at: string;
  company: Pick<Company, "id" | "name"> | null;
}

export interface ApplicationEvent {
  id: string;
  user_id: string;
  application_id: string | null;
  event_type: EventType;
  title: string;
  description: string | null;
  location: string | null;
  starts_at: string | null;
  ends_at: string | null;
  from_status: ApplicationStatus | null;
  to_status: ApplicationStatus | null;
  created_at: string;
  updated_at: string;
  application?: { id: string; role: string; company: { name: string } | null } | null;
}

export interface Reminder {
  id: string;
  user_id: string;
  application_id: string | null;
  title: string;
  notes: string | null;
  due_at: string;
  completed_at: string | null;
  created_at: string;
  application?: { id: string; role: string; company: { name: string } | null } | null;
}

export interface DocumentRecord {
  id: string;
  user_id: string;
  application_id: string | null;
  kind: DocumentKind;
  file_name: string;
  storage_path: string;
  mime_type: string | null;
  size_bytes: number | null;
  created_at: string;
}
