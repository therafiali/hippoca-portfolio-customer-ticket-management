-- The edge function writes with the service role key. This table was created outside the
-- normal path, so Supabase's default privileges did not apply to service_role.

grant usage on schema public to service_role;
grant select, insert, update, delete on table public.messages to service_role;
