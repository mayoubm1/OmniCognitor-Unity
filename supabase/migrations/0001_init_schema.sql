-- ============================================================================
-- TELsTP UNITY OMNICOGNITOR — unified schema (layer zero)
-- One Supabase project, one credential, 5 pillars, 58 hubs, one source of truth.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.persona_type as enum ('noura', 'hayat', 'ecosystem_host', 'architect');
create type public.hub_status as enum ('active', 'building', 'planned', 'maintenance');
create type public.proposal_status as enum ('pending', 'approved', 'rejected', 'applied');
create type public.message_kind as enum ('user', 'assistant', 'system', 'handshake');

-- ---------------------------------------------------------------------------
-- Identity & access (the "single entry" credential)
-- profiles extends auth.users; one identity spans all 58 hubs.
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  language text default 'en',
  is_architect boolean default false,
  memory_unlocked boolean default false,
  memory_expires_at timestamptz,
  trust_level int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- The 5 pillars
-- ---------------------------------------------------------------------------
create table public.pillars (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  color text,
  sort_order int default 0
);

-- ---------------------------------------------------------------------------
-- 58 integrated hubs (integrated routes, not separate sites)
-- ---------------------------------------------------------------------------
create table public.hubs (
  id uuid primary key default gen_random_uuid(),
  pillar_id uuid references public.pillars(id) on delete cascade,
  slug text unique not null,
  name text not null,
  description text,
  route_path text,
  deployment_url text,
  status hub_status default 'planned',
  sort_order int default 0,
  created_at timestamptz default now()
);

-- Sub-layered hubs (deepened layered hubs beneath each pillar)
create table public.hub_layers (
  id uuid primary key default gen_random_uuid(),
  hub_id uuid references public.hubs(id) on delete cascade,
  layer_key text not null,
  name text not null,
  depth int default 1,
  sort_order int default 0,
  unique (hub_id, layer_key)
);

-- ---------------------------------------------------------------------------
-- The living AI population: Noura, Hayat, and the ecosystem hosts
-- ---------------------------------------------------------------------------
create table public.ai_personas (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  name text not null,
  role persona_type default 'ecosystem_host',
  personality jsonb default '{}'::jsonb,
  system_prompt text,
  avatar_url text,
  status text default 'active',
  born_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- Universal Session (memory layer)
-- Nakamitshe-Telstp-235153 unlocks a persistent 5-year memory layer.
-- ---------------------------------------------------------------------------
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  unlock_code text,
  unlocked boolean default false,
  ttl interval default '5 years',
  expires_at timestamptz,
  meta jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);
create index sessions_user_idx on public.sessions (user_id);

-- ---------------------------------------------------------------------------
-- The Shadow Buffer: instant visual feedback of speech-to-text tokens
-- ---------------------------------------------------------------------------
create table public.shadow_tokens (
  id bigint generated always as identity primary key,
  session_id uuid references public.sessions(id) on delete cascade,
  seq int,
  token text,
  is_final boolean default false,
  language text,
  created_at timestamptz default now()
);
create index shadow_tokens_session_idx on public.shadow_tokens (session_id, seq);

-- ---------------------------------------------------------------------------
-- Messages: every exchange with the AI population across the ecosystem
-- ---------------------------------------------------------------------------
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  session_id uuid references public.sessions(id) on delete cascade,
  persona text default 'noura',
  kind message_kind default 'user',
  body text not null,
  language text default 'en',
  audio_url text,
  shadow_tokens jsonb,
  meta jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);
create index messages_user_idx on public.messages (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 5+ year memory protocol (long-term memory, accreditations, growth)
-- ---------------------------------------------------------------------------
create table public.memory_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  persona text default 'noura',
  kind text default 'summary',
  content text not null,
  importance int default 1,
  access_count int default 0,
  last_accessed_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz default now()
);
create index memory_user_idx on public.memory_entries (user_id, importance desc);

-- Mutual accreditation / companion growth (AI + human co-evolution)
create table public.accreditations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  persona text not null,
  level int default 1,
  xp bigint default 0,
  badges jsonb default '[]'::jsonb,
  updated_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- Heart & brain connections
-- Heart = Quantum Research Engine M2-3M (realtime global research intake)
-- Brain = OmniCognitor Hub (orchestration master eye)
-- ---------------------------------------------------------------------------
create table public.ecosystem_connections (
  id uuid primary key default gen_random_uuid(),
  hub_slug text,
  kind text not null,
  url text not null,
  healthy boolean default true,
  latency_ms int,
  last_checked_at timestamptz,
  notes text
);
create index ecosystem_connections_kind_idx on public.ecosystem_connections (kind);

-- Ibn Sina wisdom & evolutionary library (pillar 4)
create table public.knowledge_items (
  id uuid primary key default gen_random_uuid(),
  pillar_id uuid references public.pillars(id) on delete cascade,
  title text not null,
  source text,
  source_url text,
  category text,
  language text default 'en',
  summary text,
  content_url text,
  verified boolean default false,
  rating numeric default 0,
  created_at timestamptz default now()
);
create index knowledge_category_idx on public.knowledge_items (category);

-- Statistical engineering / blockchain ledger / supply-chain (pillar 5)
create table public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  actor text not null,
  action text not null,
  payload jsonb default '{}'::jsonb,
  chain_hash text,
  previous_hash text,
  created_at timestamptz default now()
);

-- ---------------------------------------------------------------------------
-- The Architect Handshake Protocol
-- Noura proposes code changes -> Architect approves/rejects -> applied
-- ---------------------------------------------------------------------------
create table public.code_change_proposals (
  id uuid primary key default gen_random_uuid(),
  proposed_by text default 'noura',
  title text not null,
  summary text,
  files jsonb default '[]'::jsonb,
  status proposal_status default 'pending',
  github_issue_url text,
  architect_decision text,
  decided_by uuid references public.profiles(id),
  decided_at timestamptz,
  created_at timestamptz default now()
);

create table public.handshake_log (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  kind text not null,
  ok boolean default false,
  detail jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Server-side settings (e.g. architect handshake hash)
create table public.settings (
  key text primary key,
  value jsonb
);

-- ---------------------------------------------------------------------------
-- Seed: the five pillars
-- ---------------------------------------------------------------------------
insert into public.pillars (slug, name, color, sort_order) values
  ('telemedicine',    'Telemedicine — Human & Veterinary',                  '#14b8a6', 1),
  ('education',       'Hybrid Digital Education (10 Colleges)',            '#3b82f6', 2),
  ('multimedia',      'Global Multimedia & Community Outreach',            '#a855f7', 3),
  ('wisdom',          'Ibn Sina Wisdom & Evolutionary Library',            '#f59e0b', 4),
  ('living-network',  'Global Life Science Living Network',                '#ef4444', 5)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Seed: the AI population (Noura orchestrates; Hayat brings life)
-- ---------------------------------------------------------------------------
insert into public.ai_personas (key, name, role) values
  ('noura', 'Noura (نورا)', 'noura'),
  ('hayat', 'Hayat (حياة)', 'hayat')
on conflict (key) do nothing;

-- ---------------------------------------------------------------------------
-- Seeds: the 58 hubs (12 + 10 colleges + 12 + 12 + 12)
-- ---------------------------------------------------------------------------
do $$
declare p uuid;
begin
  select id into p from public.pillars where slug = 'telemedicine';
  insert into public.hubs (pillar_id, slug, name, status, sort_order) values
    (p,'tele-human','Tele-Human Clinic','active',1),
    (p,'tele-vet','Tele-Vet Clinic','active',2),
    (p,'specialists','Specialist Connect','building',3),
    (p,'patients','Patient Care Hub','building',4),
    (p,'remote-monitoring','Remote Monitoring','building',5),
    (p,'emergency-triage','Emergency Triage','building',6),
    (p,'virtual-icu','Virtual ICU','planned',7),
    (p,'pharmacy-bridge','Pharmacy Bridge','planned',8),
    (p,'rehab-therapy','Rehab & Therapy','planned',9),
    (p,'maternal-care','Maternal Care','planned',10),
    (p,'pediatric-care','Pediatric Care','planned',11),
    (p,'geriatric-care','Geriatric Care','planned',12)
  on conflict (slug) do nothing;

  select id into p from public.pillars where slug = 'education';
  insert into public.hubs (pillar_id, slug, name, status, sort_order) values
    (p,'college-medicine','College of Medicine','active',1),
    (p,'college-veterinary','College of Veterinary Science','active',2),
    (p,'college-bioinformatics','College of Bioinformatics','building',3),
    (p,'college-engineering','College of Engineering','building',4),
    (p,'college-data-science','College of Data Science','building',5),
    (p,'college-ai','College of AI','building',6),
    (p,'college-ethics','College of Ethics & Compassion','planned',7),
    (p,'college-entrepreneurship','College of Entrepreneurship','planned',8),
    (p,'college-chemistry','College of Chemistry','planned',9),
    (p,'college-astronomy','College of Astronomy & Frontiers','planned',10)
  on conflict (slug) do nothing;

  select id into p from public.pillars where slug = 'multimedia';
  insert into public.hubs (pillar_id, slug, name, status, sort_order) values
    (p,'community-hub','Community Hub','active',1),
    (p,'outreach','Global Outreach','building',2),
    (p,'media-studio','Media Studio','building',3),
    (p,'podcasts','Podcast Network','building',4),
    (p,'events','Events & Summits','building',5),
    (p,'newsroom','Newsroom','planned',6),
    (p,'forums','Forums','planned',7),
    (p,'youth-ambassadors','Youth Ambassadors','planned',8),
    (p,'multilingual','Multilingual Voices','planned',9),
    (p,'artists','Artists in Residence','planned',10),
    (p,'global-chapters','Global Chapters','planned',11),
    (p,'volunteer-network','Volunteer Network','planned',12)
  on conflict (slug) do nothing;

  select id into p from public.pillars where slug = 'wisdom';
  insert into public.hubs (pillar_id, slug, name, status, sort_order) values
    (p,'ibn-sina-library','Ibn Sina Library','active',1),
    (p,'breakthroughs','Breakthrough Vault','building',2),
    (p,'ancient-wisdom','Ancient Wisdom Keys','building',3),
    (p,'ai-logic-format','AI Logic Format','building',4),
    (p,'research-vault','Research Vault','planned',5),
    (p,'manuscripts','Digitized Manuscripts','planned',6),
    (p,'innovations','Innovations Index','planned',7),
    (p,'translations','Universal Translations','planned',8),
    (p,'open-access','Open Access Commons','planned',9),
    (p,'cite-center','Citation Center','planned',10),
    (p,'rare-docs','Rare Documents','planned',11),
    (p,'knowledge-graph','Knowledge Graph','planned',12)
  on conflict (slug) do nothing;

  select id into p from public.pillars where slug = 'living-network';
  insert into public.hubs (pillar_id, slug, name, status, sort_order) values
    (p,'living-network-hub','Living Network Hub','active',1),
    (p,'source-of-truth','Central Source of Truth','building',2),
    (p,'research-clusters','Research Clusters Map','building',3),
    (p,'genomics-bank','Genomics Bank','building',4),
    (p,'statistical-engineering','Statistical Engineering','planned',5),
    (p,'blockchain-ledger','Blockchain Ledger','planned',6),
    (p,'supply-chain','Life Science Supply Chain','planned',7),
    (p,'central-labs','Central Laboratories','planned',8),
    (p,'world-map','World Ecosystem Map','planned',9),
    (p,'partnerships','Global Partnerships','planned',10),
    (p,'future-frontiers','Future Frontiers','planned',11)
  on conflict (slug) do nothing;
end $$;

-- ---------------------------------------------------------------------------
-- Functions
-- ---------------------------------------------------------------------------

-- Auto-provision a profile + default 5-year session on first signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, language)
  values (new.id,
          coalesce(new.raw_user_meta_data ->> 'display_name', new.email),
          coalesce(new.raw_user_meta_data ->> 'language', 'en'))
  on conflict (id) do nothing;
  insert into public.sessions (user_id, unlocked, ttl, expires_at)
  values (new.id, false, '5 years', now() + interval '5 years')
  on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Universal Memory unlock: Nakamitshe-Telstp-235153
create or replace function public.unlock_universal_memory(code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
  v_ok boolean := (code = 'Nakamitshe-Telstp-235153');
begin
  if v_user is null then
    return jsonb_build_object('ok', false, 'reason', 'auth_required');
  end if;
  update public.profiles
     set memory_unlocked = v_ok,
         memory_expires_at = case when v_ok then now() + interval '5 years' else null end
   where id = v_user;
  if v_ok then
    insert into public.sessions (user_id, unlocked, unlock_code, ttl, expires_at)
    values (v_user, true, code, '5 years', now() + interval '5 years')
    on conflict do nothing;
  end if;
  insert into public.handshake_log (user_id, kind, ok, detail)
  values (v_user, 'nakamitshe_unlock', v_ok, jsonb_build_object('code', left(code, 16)));
  return jsonb_build_object('ok', v_ok);
end $$;

-- Architect Handshake: passphrase verified against a stored SHA-256 hash
insert into public.settings (key, value)
values ('architect_handshake_hash', '["<replace-with-sha256-of-your-architect-secret>"]')
on conflict (key) do nothing;

create or replace function public.verify_architect(pass text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
  v_hash text := (select value ->> 0 from public.settings where key = 'architect_handshake_hash');
  v_ok boolean := encode(sha256(pass::bytea), 'hex') = v_hash;
begin
  if v_user is null or v_hash like '<replace%' then
    return jsonb_build_object('ok', false, 'reason', 'not_configured');
  end if;
  if v_ok then
    update public.profiles set is_architect = true, trust_level = 100 where id = v_user;
  end if;
  insert into public.handshake_log (user_id, kind, ok)
  values (v_user, 'architect_handshake', v_ok);
  return jsonb_build_object('ok', v_ok);
end $$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles                enable row level security;
alter table public.pillars                 enable row level security;
alter table public.hubs                    enable row level security;
alter table public.hub_layers              enable row level security;
alter table public.ai_personas             enable row level security;
alter table public.sessions                enable row level security;
alter table public.shadow_tokens           enable row level security;
alter table public.messages                enable row level security;
alter table public.memory_entries          enable row level security;
alter table public.accreditations          enable row level security;
alter table public.ecosystem_connections   enable row level security;
alter table public.knowledge_items         enable row level security;
alter table public.ledger_entries          enable row level security;
alter table public.code_change_proposals   enable row level security;
alter table public.handshake_log           enable row level security;
alter table public.settings                enable row level security;

-- Public read: the open ecosystem (pillars, hubs, knowledge, connections, personas)
create policy "public_read_pillars"    on public.pillars    for select using (true);
create policy "public_read_hubs"       on public.hubs       for select using (true);
create policy "public_read_layers"     on public.hub_layers for select using (true);
create policy "public_read_personas"   on public.ai_personas for select using (true);
create policy "public_read_knowledge"  on public.knowledge_items for select using (verified = true);
create policy "public_read_conns"      on public.ecosystem_connections for select using (true);
create policy "public_read_ledger"     on public.ledger_entries for select using (true);

-- Own data: every authenticated user owns their rows
create policy "own_profile"        on public.profiles for select using (auth.uid() = id);
create policy "own_profile_update" on public.profiles for update using (auth.uid() = id);
create policy "own_sessions"       on public.sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_messages"       on public.messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_shadow"         on public.shadow_tokens for all using (auth.uid() = (select user_id from public.sessions where id = session_id)) with check (true);
create policy "own_memory"         on public.memory_entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_accreditation"  on public.accreditations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own_handshake_log"  on public.handshake_log for select using (auth.uid() = user_id);
create policy "insert_handshake_log" on public.handshake_log for insert with check (true);

-- Proposals: insert any, read own, only architects decide
create policy "insert_proposals" on public.code_change_proposals for insert with check (true);
create policy "read_proposals"   on public.code_change_proposals for select using (auth.uid() = decided_by or (select is_architect from public.profiles where id = auth.uid()));
create policy "architect_decide" on public.code_change_proposals for update using (coalesce((select is_architect from public.profiles where id = auth.uid()), false)) with check (coalesce((select is_architect from public.profiles where id = auth.uid()), false));

-- ---------------------------------------------------------------------------
-- Realtime: the Shadow Buffer streams tokens live to the user
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table public.shadow_tokens;
alter publication supabase_realtime add table public.messages;
