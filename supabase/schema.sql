-- CodeHelio live chat: database setup for Supabase (free tier).
--
-- Run this once in your Supabase project: Dashboard -> SQL Editor -> New query -> paste -> Run.
-- It is safe to run again; it drops and recreates the policies, functions and triggers.
--
-- How access works:
--   * Visitors are signed in with Supabase "anonymous sign-ins", so each browser gets its own user id.
--     Row Level Security (RLS) lets a visitor see and write only their own conversations.
--   * Team members sign in to /admin with email + password. Only users listed in chat_admins can
--     read every conversation and reply.

-- ---------------------------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------------------------

create table if not exists public.chat_admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id                   uuid primary key default gen_random_uuid(),
  visitor_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  visitor_email        text not null check (char_length(visitor_email) between 3 and 254),
  page_url             text check (char_length(page_url) <= 500),
  status               text not null default 'open' check (status in ('open', 'closed')),
  last_message_at      timestamptz not null default now(),
  last_message_preview text,
  last_sender          text check (last_sender in ('visitor', 'admin')),
  created_at           timestamptz not null default now()
);

create index if not exists conversations_last_message_at_idx on public.conversations (last_message_at desc);
create index if not exists conversations_visitor_id_idx on public.conversations (visitor_id);

create table if not exists public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender          text not null check (sender in ('visitor', 'admin')),
  sender_id       uuid not null default auth.uid(),
  body            text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at      timestamptz not null default now()
);

create index if not exists messages_conversation_idx on public.messages (conversation_id, created_at);
create index if not exists messages_sender_recent_idx on public.messages (sender_id, created_at);

-- ---------------------------------------------------------------------------------------------
-- Helpers and triggers
-- ---------------------------------------------------------------------------------------------

-- True when the signed-in user is a team member. SECURITY DEFINER so policies can call it
-- without visitors being able to read chat_admins.
create or replace function public.is_chat_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.chat_admins where user_id = auth.uid());
$$;

-- Keep the inbox summary on the conversation up to date, and reopen a closed chat when the
-- visitor writes again.
create or replace function public.chat_after_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversations
     set last_message_at      = new.created_at,
         last_message_preview = left(new.body, 140),
         last_sender          = new.sender,
         status               = case when new.sender = 'visitor' then 'open' else status end
   where id = new.conversation_id;
  return new;
end;
$$;

drop trigger if exists chat_after_message on public.messages;
create trigger chat_after_message
  after insert on public.messages
  for each row execute function public.chat_after_message();

-- Simple spam limits for visitors: 10 messages a minute, 5 new chats a day per browser.
create or replace function public.chat_rate_limit_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.sender = 'visitor' and (
    select count(*) from public.messages
     where sender_id = new.sender_id and created_at > now() - interval '1 minute'
  ) >= 10 then
    raise exception 'You are sending messages too quickly. Please wait a moment.';
  end if;
  return new;
end;
$$;

drop trigger if exists chat_rate_limit_message on public.messages;
create trigger chat_rate_limit_message
  before insert on public.messages
  for each row execute function public.chat_rate_limit_message();

create or replace function public.chat_rate_limit_conversation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (
    select count(*) from public.conversations
     where visitor_id = new.visitor_id and created_at > now() - interval '1 day'
  ) >= 5 then
    raise exception 'Too many new chats today. Please continue your existing chat or email us.';
  end if;
  return new;
end;
$$;

drop trigger if exists chat_rate_limit_conversation on public.conversations;
create trigger chat_rate_limit_conversation
  before insert on public.conversations
  for each row execute function public.chat_rate_limit_conversation();

-- ---------------------------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------------------------

alter table public.chat_admins   enable row level security;
alter table public.conversations enable row level security;
alter table public.messages      enable row level security;

-- chat_admins: a team member can see their own row; nobody can change it from the site.
-- Add admins from the SQL Editor (see supabase/README.md).
drop policy if exists "admins see own row" on public.chat_admins;
create policy "admins see own row" on public.chat_admins
  for select to authenticated
  using (user_id = auth.uid());

-- conversations
drop policy if exists "read own or admin" on public.conversations;
create policy "read own or admin" on public.conversations
  for select to authenticated
  using (visitor_id = auth.uid() or public.is_chat_admin());

drop policy if exists "visitor starts own chat" on public.conversations;
create policy "visitor starts own chat" on public.conversations
  for insert to authenticated
  with check (visitor_id = auth.uid() and status = 'open');

drop policy if exists "admin updates chats" on public.conversations;
create policy "admin updates chats" on public.conversations
  for update to authenticated
  using (public.is_chat_admin())
  with check (public.is_chat_admin());

drop policy if exists "admin deletes chats" on public.conversations;
create policy "admin deletes chats" on public.conversations
  for delete to authenticated
  using (public.is_chat_admin());

-- messages
drop policy if exists "read own or admin" on public.messages;
create policy "read own or admin" on public.messages
  for select to authenticated
  using (
    public.is_chat_admin()
    or exists (
      select 1 from public.conversations c
       where c.id = conversation_id and c.visitor_id = auth.uid()
    )
  );

drop policy if exists "visitor writes in own chat" on public.messages;
create policy "visitor writes in own chat" on public.messages
  for insert to authenticated
  with check (
    sender = 'visitor'
    and sender_id = auth.uid()
    and exists (
      select 1 from public.conversations c
       where c.id = conversation_id and c.visitor_id = auth.uid()
    )
  );

drop policy if exists "admin replies" on public.messages;
create policy "admin replies" on public.messages
  for insert to authenticated
  with check (sender = 'admin' and sender_id = auth.uid() and public.is_chat_admin());

drop policy if exists "admin deletes messages" on public.messages;
create policy "admin deletes messages" on public.messages
  for delete to authenticated
  using (public.is_chat_admin());

-- ---------------------------------------------------------------------------------------------
-- Grants: only signed-in users (anonymous visitors and team members) touch these tables.
-- ---------------------------------------------------------------------------------------------

revoke all on public.chat_admins, public.conversations, public.messages from anon;
grant select on public.chat_admins to authenticated;
grant select, insert, delete on public.conversations to authenticated;
grant update (status) on public.conversations to authenticated;
grant select, insert, delete on public.messages to authenticated;

revoke all on function public.is_chat_admin() from public, anon;
grant execute on function public.is_chat_admin() to authenticated;

-- ---------------------------------------------------------------------------------------------
-- Realtime: push new messages and inbox changes to the site and /admin.
-- Realtime applies the RLS policies above, so visitors only receive their own messages.
-- ---------------------------------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'conversations'
  ) then
    alter publication supabase_realtime add table public.conversations;
  end if;
end;
$$;
