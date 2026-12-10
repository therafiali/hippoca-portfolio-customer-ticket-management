-- Chat history for the Hippoca AI assistant.
-- Idempotent: safe to run even if the table was already created from the dashboard.

create table if not exists public.messages (
  id         uuid primary key default gen_random_uuid(),
  session_id text not null,
  role       text not null check (role in ('user', 'assistant')),
  content    text not null,
  source     text,
  created_at timestamptz not null default now()
);

-- Make sure every column the edge function writes exists.
alter table public.messages add column if not exists source text;
alter table public.messages add column if not exists created_at timestamptz not null default now();

create index if not exists messages_session_created_idx
  on public.messages (session_id, created_at);

-- PostgREST only exposes what the API roles are granted.
grant usage on schema public to anon, authenticated;
grant select on table public.messages to anon, authenticated;

alter table public.messages enable row level security;

-- Read-only for everyone: this demo has no auth, so history is keyed by session_id.
-- Writes happen only from the edge function with the service role key (bypasses RLS).
drop policy if exists "Anyone can read chat messages" on public.messages;
create policy "Anyone can read chat messages"
  on public.messages
  for select
  using (true);
