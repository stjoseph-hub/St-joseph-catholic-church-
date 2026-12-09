-- Supabase PostgreSQL Schema for St. Joseph Guardian of the Redeemer Catholic Church
-- Run this migration in your Supabase SQL Editor when connecting SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.

create table if not exists public.parish_settings (
  id text primary key default 'default',
  content jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.parish_events (
  id text primary key,
  title text not null,
  event_date text not null,
  event_time text not null,
  venue text not null,
  category text not null,
  description text not null,
  image_url text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.parish_announcements (
  id text primary key,
  title text not null,
  category text not null,
  published_date text not null,
  summary text not null,
  body text not null,
  is_urgent boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.parish_ministries (
  id text primary key,
  name text not null,
  category text not null,
  meeting_schedule text not null,
  coordinator text not null,
  description text not null,
  contact_info text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.prayer_requests (
  id text primary key,
  name text not null,
  email text not null default '',
  category text not null,
  intention text not null,
  is_anonymous boolean not null default false,
  status text not null default 'Received',
  created_at timestamptz not null default now()
);

create table if not exists public.parish_enquiries (
  id text primary key,
  full_name text not null,
  email text not null,
  phone text not null default '',
  enquiry_type text not null,
  subject text not null,
  message text not null,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

alter table public.parish_settings enable row level security;
alter table public.parish_events enable row level security;
alter table public.parish_announcements enable row level security;
alter table public.parish_ministries enable row level security;
alter table public.prayer_requests enable row level security;
alter table public.parish_enquiries enable row level security;

-- Public read access for published parish content
drop policy if exists "Public read settings" on public.parish_settings;
create policy "Public read settings" on public.parish_settings for select using (true);

drop policy if exists "Public read published events" on public.parish_events;
create policy "Public read published events" on public.parish_events for select using (published = true);

drop policy if exists "Public read published announcements" on public.parish_announcements;
create policy "Public read published announcements" on public.parish_announcements for select using (published = true);

drop policy if exists "Public read ministries" on public.parish_ministries;
create policy "Public read ministries" on public.parish_ministries for select using (true);

-- Public insert access for prayer requests and enquiries
drop policy if exists "Public submit prayer requests" on public.prayer_requests;
create policy "Public submit prayer requests" on public.prayer_requests for insert with check (true);

drop policy if exists "Public submit enquiries" on public.parish_enquiries;
create policy "Public submit enquiries" on public.parish_enquiries for insert with check (true);

-- Explicit PostgreSQL role privileges (required in Supabase projects with restricted default public grants)
grant usage on schema public to anon, authenticated, service_role;

grant select on public.parish_settings, public.parish_events, public.parish_announcements, public.parish_ministries to anon, authenticated;
grant insert on public.prayer_requests, public.parish_enquiries to anon, authenticated;
grant all on public.parish_settings, public.parish_events, public.parish_announcements, public.parish_ministries, public.prayer_requests, public.parish_enquiries to service_role;

-- Private admin credential hash store (service_role only, never readable by anon/public)
create table if not exists public.parish_admin_auth (
  id text primary key default 'default',
  salt text not null,
  password_hash text not null,
  claimed_at timestamptz not null default now()
);

alter table public.parish_admin_auth enable row level security;
grant all on public.parish_admin_auth to service_role;

-- Uploaded parish media storage (for serverless hosts without persistent local disk)
create table if not exists public.parish_media (
  id text primary key,
  mime_type text not null,
  data_base64 text not null,
  created_at timestamptz not null default now()
);

alter table public.parish_media enable row level security;
drop policy if exists "Public read parish media" on public.parish_media;
create policy "Public read parish media" on public.parish_media for select using (true);
grant select on public.parish_media to anon, authenticated;
grant all on public.parish_media to service_role;

