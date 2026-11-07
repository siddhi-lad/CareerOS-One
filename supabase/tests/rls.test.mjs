import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
const db = new PGlite();
const dir = new URL("../migrations/", import.meta.url).pathname;

// Minimal stand-ins for Supabase's managed schemas.
await db.exec(`
  create role authenticated nologin; create role anon nologin;
  create schema auth; create schema storage;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql as $$ select string_to_array(name, '/') $$;
  grant usage on schema public, auth, storage to authenticated;
`);
for (const f of fs.readdirSync(dir).sort()) await db.exec(fs.readFileSync(dir + f, "utf8"));
await db.exec(`grant select, insert, update, delete on all tables in schema public to authenticated;
               grant select, insert, update, delete on all tables in schema storage to authenticated;`);

let pass = 0, fail = 0;
const check = (name, ok, extra = "") => { (ok ? pass++ : fail++); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  → " + extra : ""}`); };
const as = async (uid, sql, params) => {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${uid}',false);`);
  try { return await db.query(sql, params); } finally { await db.exec("reset role;"); }
};
const denied = async (uid, sql, params) => { try { const r = await as(uid, sql, params); return r.affectedRows === 0 || r.rows.length === 0 ? "blocked(0 rows)" : null; } catch (e) { return "error: " + e.message.split("\n")[0]; } };

// Two users; profile trigger should fire on signup.
const A = (await db.query(`insert into auth.users (email, raw_user_meta_data) values ('a@x.com','{"full_name":"Alice A"}') returning id`)).rows[0].id;
const B = (await db.query(`insert into auth.users (email) values ('b@x.com') returning id`)).rows[0].id;
check("signup trigger creates profile with full_name", (await db.query(`select full_name from public.profiles where id=$1`, [A])).rows[0]?.full_name === "Alice A");

const coA = (await as(A, `insert into companies (user_id,name) values ($1,'Acme') returning id`, [A])).rows[0].id;
const coB = (await as(B, `insert into companies (user_id,name) values ($1,'Beta') returning id`, [B])).rows[0].id;
check("RLS enabled on all 7 tables", (await db.query(`select count(*)::int n from pg_tables where schemaname='public' and rowsecurity`)).rows[0].n === 7);

const appA = (await as(A, `insert into applications (user_id,company_id,role,status) values ($1,$2,'Engineer','applied') returning id`, [A, coA])).rows[0].id;
check("A sees own application", (await as(A, `select id from applications`)).rows.length === 1);
check("B cannot see A's application", (await as(B, `select id from applications`)).rows.length === 0);
check("B cannot see A's company", (await as(B, `select id from companies where id=$1`, [coA])).rows.length === 0);
check("B cannot UPDATE A's application", (await as(B, `update applications set role='hacked' where id=$1 returning id`, [appA])).rows.length === 0);
check("B cannot DELETE A's application", (await as(B, `delete from applications where id=$1 returning id`, [appA])).rows.length === 0);
check("row survived B's attempts", (await db.query(`select role from applications where id=$1`, [appA])).rows[0]?.role === "Engineer");

let r = await denied(B, `insert into applications (user_id,company_id,role) values ($1,$2,'Spoof')`, [A, coB]);
check("B cannot insert a row owned by A", !!r, r);
r = await denied(B, `insert into applications (user_id,company_id,role) values ($1,$2,'Steal')`, [B, coA]);
check("B cannot attach own application to A's company", !!r, r);
r = await denied(B, `insert into application_events (user_id,application_id,event_type,title) values ($1,$2,'note','x')`, [B, appA]);
check("B cannot attach an event to A's application", !!r, r);
r = await denied(B, `insert into reminders (user_id,application_id,title,due_at) values ($1,$2,'x',now())`, [B, appA]);
check("B cannot attach a reminder to A's application", !!r, r);
r = await denied(B, `insert into documents (user_id,application_id,file_name,storage_path) values ($1,$2,'f','p1')`, [B, appA]);
check("B cannot attach a document to A's application", !!r, r);
r = await denied(A, `update applications set user_id=$1 where id=$2`, [B, appA]);
check("A cannot reassign ownership to B", !!r, r);

// History trigger
await as(A, `update applications set status='interview', position=5 where id=$1`, [appA]);
await as(A, `update applications set position=9 where id=$1`, [appA]); // reorder only
const hist = (await as(A, `select from_status,to_status from application_events where application_id=$1 and event_type='status_change' order by created_at, id`, [appA])).rows;
check("history logs creation + one stage change, not position-only updates", hist.length === 2 && hist[1].from_status === "applied" && hist[1].to_status === "interview", JSON.stringify(hist));
check("B cannot read A's history", (await as(B, `select id from application_events`)).rows.length === 0);

// Constraints
r = await denied(A, `insert into applications (user_id,company_id,role,status) values ($1,$2,'X','bogus')`, [A, coA]);
check("invalid status rejected by CHECK", r?.startsWith("error"), r);
r = await denied(A, `insert into applications (user_id,company_id,role,salary_min,salary_max) values ($1,$2,'X',100,50)`, [A, coA]);
check("salary_max < salary_min rejected", r?.startsWith("error"), r);
r = await denied(A, `insert into companies (user_id,name) values ($1,'ACME')`, [A]);
check("duplicate company name (case-insensitive) rejected", r?.startsWith("error"), r);
r = await denied(A, `insert into application_events (user_id,event_type,title,starts_at,ends_at) values ($1,'interview','x','2026-01-02','2026-01-01')`, [A]);
check("event ending before start rejected", r?.startsWith("error"), r);

// updated_at trigger
const before = (await db.query(`select updated_at from applications where id=$1`, [appA])).rows[0].updated_at;
await new Promise((res) => setTimeout(res, 15));
await as(A, `update applications set notes='n' where id=$1`, [appA]);
check("updated_at advances on update", (await db.query(`select updated_at from applications where id=$1`, [appA])).rows[0].updated_at > before);

// Storage policies
check("bucket is private", (await db.query(`select public from storage.buckets where id='documents'`)).rows[0].public === false);
await as(A, `insert into storage.objects (bucket_id,name) values ('documents', $1)`, [`${A}/cv.pdf`]);
r = await denied(B, `insert into storage.objects (bucket_id,name) values ('documents', $1)`, [`${A}/evil.pdf`]);
check("B cannot upload into A's folder", !!r, r);
check("B cannot list A's files", (await as(B, `select name from storage.objects`)).rows.length === 0);
check("A can list own files", (await as(A, `select name from storage.objects`)).rows.length === 1);

// Cascade
await db.query(`delete from auth.users where id=$1`, [A]);
const left = (await db.query(`select (select count(*) from applications)::int a, (select count(*) from application_events where user_id='${A}')::int e, (select count(*) from profiles where id='${A}')::int p`)).rows[0];
check("deleting a user cascades to all their data", left.a === 0 && left.e === 0 && left.p === 0, JSON.stringify(left));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
