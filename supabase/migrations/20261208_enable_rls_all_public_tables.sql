-- Fix for Supabase security alert "rls_disabled_in_public" (06 Dec 2026).
--
-- Turns Row-Level Security ON for every table in the public schema that has it
-- off, and adds NO policies. Result: the public (anon / publishable) key and
-- signed-in browser users can no longer read or change any table directly.
--
-- Why this is safe for the site: every table read/write in the code goes
-- through server routes using the service-role key (src/lib/server/supabaseAdmin.ts),
-- which bypasses RLS. Browser code (src/lib/supabaseClient.ts) only uses
-- Supabase Auth (sign-in, user_metadata), never .from('<table>').
-- pg_cron / pg_net jobs run as the postgres owner and are unaffected.
--
-- Safe to run more than once.
do $$
declare t record;
begin
  for t in
    select schemaname, tablename
    from pg_tables
    where schemaname = 'public' and rowsecurity = false
  loop
    execute format('alter table %I.%I enable row level security', t.schemaname, t.tablename);
    raise notice 'RLS enabled on %.%', t.schemaname, t.tablename;
  end loop;
end $$;

-- Check: should return no rows.
select schemaname, tablename from pg_tables where schemaname = 'public' and rowsecurity = false;
