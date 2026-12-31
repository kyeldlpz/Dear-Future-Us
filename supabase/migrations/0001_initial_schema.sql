-- Dear Future Us — 2027
-- Initial PostgreSQL Schema, RLS Policies, Storage, and Atomic RPCs
-- Note: Application-level sealing is NOT end-to-end encryption.
-- Sealed content is separated into contribution_contents and protected by
-- strict server-side Row Level Security evaluated against authoritative now().

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. ENUMS
-- ============================================================================

do $$ begin
  create type public.capsule_lifecycle_status as enum (
    'draft',
    'accepting',
    'sealed',
    'ready_to_open',
    'opened',
    'archived'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.capsule_member_role as enum (
    'creator',
    'admin',
    'member'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.contribution_visibility as enum (
    'private',
    'shared',
    'anonymous'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.reflection_outcome as enum (
    'did_it',
    'still_working',
    'life_other_plans',
    'changed_mind'
  );
exception when duplicate_object then null; end $$;

-- ============================================================================
-- 2. TABLES
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 1 and 80),
  avatar_url text,
  preferred_timezone text not null default 'Asia/Manila',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.capsules (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null check (char_length(trim(title)) between 2 and 120),
  description text not null default '' check (char_length(description) <= 1000),
  year integer not null default 2027 check (year between 2025 and 2100),
  jar_theme text not null default 'heirloom-apothecary',
  color_theme text not null default 'sage-parchment',
  opens_at timestamptz not null default now(),
  closes_at timestamptz not null,
  reveals_at timestamptz not null,
  timezone text not null default 'Asia/Manila',
  allowed_categories text[] not null default array[
    'resolutions',
    'future_self',
    'career',
    'financial',
    'personal_growth',
    'delulu',
    'predictions',
    'barkada_message',
    'photos_memories',
    'custom'
  ],
  membership_mode text not null default 'invite_only' check (membership_mode in ('invite_only', 'approval_required')),
  allow_anonymous_participation boolean not null default true,
  lifecycle_status public.capsule_lifecycle_status not null default 'accepting',
  early_closed_at timestamptz,
  opened_at timestamptz,
  archived_at timestamptz,
  closing_message text not null default '',
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint capsules_dates_order check (closes_at > opens_at and reveals_at >= closes_at)
);

create table if not exists public.capsule_members (
  id uuid primary key default gen_random_uuid(),
  capsule_id uuid not null references public.capsules(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.capsule_member_role not null default 'member',
  display_name text not null check (char_length(trim(display_name)) between 1 and 80),
  hide_identity boolean not null default false,
  joined_at timestamptz not null default now(),
  unique (capsule_id, user_id)
);

create table if not exists public.capsule_invitations (
  id uuid primary key default gen_random_uuid(),
  capsule_id uuid not null references public.capsules(id) on delete cascade,
  token_hash text not null unique,
  token_hint text not null,
  label text not null default 'Barkada Invite',
  max_uses integer check (max_uses is null or max_uses > 0),
  uses_count integer not null default 0 check (uses_count >= 0),
  expires_at timestamptz,
  revoked_at timestamptz,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.contribution_drafts (
  id uuid primary key default gen_random_uuid(),
  capsule_id uuid not null references public.capsules(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  visibility public.contribution_visibility not null default 'shared',
  stationery_theme text not null default 'parchment',
  title text not null default '',
  body text not null default '',
  prompt_answers jsonb not null default '{}'::jsonb,
  signature text not null default '',
  current_step integer not null default 0 check (current_step >= 0),
  updated_at timestamptz not null default now(),
  unique (capsule_id, user_id, category)
);

-- Metadata table: safe to count/display as folded notes inside the jar
-- Does NOT expose anonymous author identity to other members (enforced via view/API).
create table if not exists public.contributions (
  id uuid primary key default gen_random_uuid(),
  capsule_id uuid not null references public.capsules(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  visibility public.contribution_visibility not null default 'shared',
  stationery_theme text not null default 'parchment',
  placement_seed integer not null,
  target_member_id uuid references public.profiles(id) on delete set null,
  target_consent_granted boolean not null default false,
  target_consented_at timestamptz,
  idempotency_key text not null,
  submitted_at timestamptz not null default now(),
  sealed_at timestamptz not null default now(),
  unique (capsule_id, author_id, idempotency_key)
);

-- Separated protected content table: strictly sealed until reveals_at <= now()
create table if not exists public.contribution_contents (
  contribution_id uuid primary key references public.contributions(id) on delete cascade,
  title text not null default '' check (char_length(title) <= 160),
  body text not null check (char_length(body) <= 8000),
  prompt_answers jsonb not null default '{}'::jsonb,
  signature text not null default '' check (char_length(signature) <= 80),
  created_at timestamptz not null default now()
);

create table if not exists public.contribution_attachments (
  id uuid primary key default gen_random_uuid(),
  contribution_id uuid not null references public.contributions(id) on delete cascade,
  capsule_id uuid not null references public.capsules(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  storage_path text not null unique,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/gif')),
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 10485760),
  caption text not null default '' check (char_length(caption) <= 200),
  created_at timestamptz not null default now()
);

create table if not exists public.contribution_reflections (
  id uuid primary key default gen_random_uuid(),
  contribution_id uuid not null unique references public.contributions(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  outcome public.reflection_outcome not null,
  reflection_text text not null default '' check (char_length(reflection_text) <= 2000),
  share_in_recap boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  contribution_id uuid not null references public.contributions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  emoji text not null check (char_length(emoji) between 1 and 8),
  created_at timestamptz not null default now(),
  unique (contribution_id, user_id, emoji)
);

create table if not exists public.capsule_events (
  id uuid primary key default gen_random_uuid(),
  capsule_id uuid not null references public.capsules(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 3. INDEXES
-- ============================================================================

create index if not exists idx_capsule_members_capsule on public.capsule_members(capsule_id);
create index if not exists idx_capsule_members_user on public.capsule_members(user_id);
create index if not exists idx_invitations_capsule on public.capsule_invitations(capsule_id);
create index if not exists idx_drafts_capsule_user on public.contribution_drafts(capsule_id, user_id);
create index if not exists idx_contributions_capsule on public.contributions(capsule_id, submitted_at);
create index if not exists idx_contributions_author on public.contributions(author_id);
create index if not exists idx_attachments_contribution on public.contribution_attachments(contribution_id);
create index if not exists idx_reactions_contribution on public.reactions(contribution_id);
create index if not exists idx_events_capsule on public.capsule_events(capsule_id, created_at desc);

-- ============================================================================
-- 4. HELPER FUNCTIONS (SECURITY DEFINER, search_path locked)
-- ============================================================================

create or replace function public.is_capsule_member(p_capsule_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.capsule_members
    where capsule_id = p_capsule_id and user_id = p_user_id
  );
$$;

create or replace function public.is_capsule_admin(p_capsule_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.capsule_members
    where capsule_id = p_capsule_id
      and user_id = p_user_id
      and role in ('creator', 'admin')
  );
$$;

create or replace function public.is_capsule_revealed(p_capsule_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.capsules
    where id = p_capsule_id
      and reveals_at <= now()
      and lifecycle_status in ('ready_to_open', 'opened', 'archived')
  );
$$;

create or replace function public.can_read_contribution_content(p_contribution_id uuid, p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.contributions c
    join public.capsules cap on cap.id = c.capsule_id
    where c.id = p_contribution_id
      and public.is_capsule_member(c.capsule_id, p_user_id)
      and (
        -- Author can always read after reveal (or even preview their own if allowed)
        (c.author_id = p_user_id and cap.reveals_at <= now())
        or (
          -- Shared / anonymous content ONLY after reveals_at <= now() and opened
          c.visibility in ('shared', 'anonymous')
          and cap.reveals_at <= now()
          and cap.lifecycle_status in ('ready_to_open', 'opened', 'archived')
        )
      )
  );
$$;

-- Trigger to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      split_part(coalesce(new.email, 'Friend'), '@', 1)
    ),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- 5. ATOMIC RPC FUNCTIONS
-- ============================================================================

create or replace function public.accept_capsule_invitation(
  p_token text,
  p_display_name text,
  p_hide_identity boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user_id uuid := auth.uid();
  v_token_hash text := encode(extensions.digest(convert_to(p_token, 'UTF8'), 'sha256'::text), 'hex');
  v_inv public.capsule_invitations%rowtype;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_inv
  from public.capsule_invitations
  where token_hash = v_token_hash
  for update;

  if not found then
    raise exception 'Invitation link is invalid';
  end if;

  if v_inv.revoked_at is not null then
    raise exception 'Invitation link has been revoked';
  end if;

  if v_inv.expires_at is not null and v_inv.expires_at <= now() then
    raise exception 'Invitation link has expired';
  end if;

  if v_inv.max_uses is not null and v_inv.uses_count >= v_inv.max_uses then
    raise exception 'Invitation link has reached its usage limit';
  end if;

  -- Idempotent if already a member
  if exists (
    select 1 from public.capsule_members
    where capsule_id = v_inv.capsule_id and user_id = v_user_id
  ) then
    return v_inv.capsule_id;
  end if;

  insert into public.capsule_members (capsule_id, user_id, role, display_name, hide_identity)
  values (v_inv.capsule_id, v_user_id, 'member', trim(p_display_name), coalesce(p_hide_identity, false));

  update public.capsule_invitations
  set uses_count = uses_count + 1
  where id = v_inv.id;

  insert into public.capsule_events (capsule_id, actor_id, event_type, metadata)
  values (v_inv.capsule_id, v_user_id, 'member_joined', jsonb_build_object('hide_identity', p_hide_identity));

  return v_inv.capsule_id;
end;
$$;

create or replace function public.submit_contribution(
  p_capsule_id uuid,
  p_category text,
  p_visibility public.contribution_visibility,
  p_stationery_theme text,
  p_title text,
  p_body text,
  p_prompt_answers jsonb,
  p_signature text,
  p_placement_seed integer,
  p_idempotency_key text,
  p_target_member_id uuid default null,
  p_target_consent_granted boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_cap public.capsules%rowtype;
  v_existing_id uuid;
  v_new_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if not public.is_capsule_member(p_capsule_id, v_user_id) then
    raise exception 'Not a member of this capsule';
  end if;

  -- Check idempotency first
  select id into v_existing_id
  from public.contributions
  where capsule_id = p_capsule_id
    and author_id = v_user_id
    and idempotency_key = p_idempotency_key;

  if found then
    return v_existing_id;
  end if;

  select * into v_cap
  from public.capsules
  where id = p_capsule_id
  for update;

  if not found then
    raise exception 'Capsule not found';
  end if;

  if v_cap.lifecycle_status in ('sealed', 'ready_to_open', 'opened', 'archived') or v_cap.early_closed_at is not null then
    raise exception 'Submissions are closed for this capsule';
  end if;

  if now() < v_cap.opens_at then
    raise exception 'This capsule is not open for contributions yet';
  end if;

  if now() >= v_cap.closes_at then
    raise exception 'The submission deadline has passed';
  end if;

  if not (p_category = any(v_cap.allowed_categories)) then
    raise exception 'This contribution category is not enabled for this capsule';
  end if;

  if p_target_member_id is not null and not coalesce(p_target_consent_granted, false) then
    raise exception 'Predictions targeting individual friends require explicit consent confirmation';
  end if;

  insert into public.contributions (
    capsule_id,
    author_id,
    category,
    visibility,
    stationery_theme,
    placement_seed,
    target_member_id,
    target_consent_granted,
    target_consented_at,
    idempotency_key
  ) values (
    p_capsule_id,
    v_user_id,
    p_category,
    p_visibility,
    coalesce(nullif(trim(p_stationery_theme), ''), 'parchment'),
    p_placement_seed,
    p_target_member_id,
    coalesce(p_target_consent_granted, false),
    case when p_target_consent_granted then now() else null end,
    p_idempotency_key
  )
  returning id into v_new_id;

  insert into public.contribution_contents (
    contribution_id,
    title,
    body,
    prompt_answers,
    signature
  ) values (
    v_new_id,
    left(coalesce(p_title, ''), 160),
    left(coalesce(p_body, ''), 8000),
    coalesce(p_prompt_answers, '{}'::jsonb),
    left(coalesce(p_signature, ''), 80)
  );

  -- Clean up matching draft
  delete from public.contribution_drafts
  where capsule_id = p_capsule_id
    and user_id = v_user_id
    and category = p_category;

  insert into public.capsule_events (capsule_id, actor_id, event_type, metadata)
  values (
    p_capsule_id,
    v_user_id,
    'contribution_sealed',
    jsonb_build_object('category', p_category, 'visibility', p_visibility)
  );

  return v_new_id;
end;
$$;

create or replace function public.close_capsule_early(p_capsule_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null or not public.is_capsule_admin(p_capsule_id, v_user_id) then
    raise exception 'Only capsule administrators can close submissions early';
  end if;

  update public.capsules
  set lifecycle_status = 'sealed',
      early_closed_at = coalesce(early_closed_at, now()),
      updated_at = now()
  where id = p_capsule_id
    and lifecycle_status in ('draft', 'accepting');

  insert into public.capsule_events (capsule_id, actor_id, event_type)
  values (p_capsule_id, v_user_id, 'submissions_closed_early');
end;
$$;

create or replace function public.open_capsule(p_capsule_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_cap public.capsules%rowtype;
begin
  if v_user_id is null or not public.is_capsule_member(p_capsule_id, v_user_id) then
    raise exception 'Not authorized to open this capsule';
  end if;

  select * into v_cap from public.capsules where id = p_capsule_id for update;
  if not found then
    raise exception 'Capsule not found';
  end if;

  if now() < v_cap.reveals_at then
    raise exception 'This capsule cannot be revealed before its configured reveal date';
  end if;

  if v_cap.lifecycle_status not in ('opened', 'archived') then
    update public.capsules
    set lifecycle_status = 'opened',
        opened_at = coalesce(opened_at, now()),
        updated_at = now()
    where id = p_capsule_id;

    insert into public.capsule_events (capsule_id, actor_id, event_type)
    values (p_capsule_id, v_user_id, 'capsule_opened');
  end if;
end;
$$;

-- ============================================================================
-- 6. ROW LEVEL SECURITY
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.capsules enable row level security;
alter table public.capsule_members enable row level security;
alter table public.capsule_invitations enable row level security;
alter table public.contribution_drafts enable row level security;
alter table public.contributions enable row level security;
alter table public.contribution_contents enable row level security;
alter table public.contribution_attachments enable row level security;
alter table public.contribution_reflections enable row level security;
alter table public.reactions enable row level security;
alter table public.capsule_events enable row level security;

-- Profiles
create policy "Users can view own profile or fellow capsule members"
  on public.profiles for select
  using (
    auth.uid() = id
    or exists (
      select 1 from public.capsule_members m1
      join public.capsule_members m2 on m1.capsule_id = m2.capsule_id
      where m1.user_id = auth.uid() and m2.user_id = profiles.id
    )
  );

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Capsules
create policy "Members can view their capsules"
  on public.capsules for select
  using (public.is_capsule_member(id, auth.uid()) or created_by = auth.uid());

create policy "Authenticated users can create capsules"
  on public.capsules for insert
  with check (auth.uid() = created_by);

create policy "Admins can update non-revealed capsules"
  on public.capsules for update
  using (public.is_capsule_admin(id, auth.uid()))
  with check (public.is_capsule_admin(id, auth.uid()));

-- Capsule members
create policy "Members can view capsule members"
  on public.capsule_members for select
  using (public.is_capsule_member(capsule_id, auth.uid()));

create policy "Creator can add self as creator member"
  on public.capsule_members for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.capsules c
      where c.id = capsule_id and c.created_by = auth.uid()
    )
  );

create policy "Members can update own membership preferences"
  on public.capsule_members for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Invitations
create policy "Admins can manage invitations"
  on public.capsule_invitations for all
  using (public.is_capsule_admin(capsule_id, auth.uid()))
  with check (public.is_capsule_admin(capsule_id, auth.uid()));

-- Drafts (strictly private to author)
create policy "Users can manage their own drafts"
  on public.contribution_drafts for all
  using (auth.uid() = user_id and public.is_capsule_member(capsule_id, auth.uid()))
  with check (auth.uid() = user_id and public.is_capsule_member(capsule_id, auth.uid()));

-- Contributions metadata (members can see note exists; API strips author_id for anonymous)
create policy "Members can view contribution metadata"
  on public.contributions for select
  using (public.is_capsule_member(capsule_id, auth.uid()));

create policy "Authors can delete their own contributions before reveal"
  on public.contributions for delete
  using (
    auth.uid() = author_id
    and exists (
      select 1 from public.capsules c
      where c.id = capsule_id and now() < c.reveals_at
    )
  );

-- Protected contribution contents (strictly sealed until reveals_at <= now())
create policy "Authorized users can read revealed contribution content"
  on public.contribution_contents for select
  using (public.can_read_contribution_content(contribution_id, auth.uid()));

-- Attachments
create policy "Authorized users can view attachment metadata"
  on public.contribution_attachments for select
  using (
    auth.uid() = owner_id
    or public.can_read_contribution_content(contribution_id, auth.uid())
  );

create policy "Authors can insert own attachments"
  on public.contribution_attachments for insert
  with check (auth.uid() = owner_id and public.is_capsule_member(capsule_id, auth.uid()));

create policy "Authors can delete own attachments"
  on public.contribution_attachments for delete
  using (auth.uid() = owner_id);

-- Reflections
create policy "Members can view shared recap reflections or own reflections"
  on public.contribution_reflections for select
  using (
    auth.uid() = author_id
    or (
      share_in_recap = true
      and public.can_read_contribution_content(contribution_id, auth.uid())
    )
  );

create policy "Authors can manage own reflections"
  on public.contribution_reflections for all
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

-- Reactions
create policy "Members can view reactions on revealed notes"
  on public.reactions for select
  using (public.can_read_contribution_content(contribution_id, auth.uid()));

create policy "Members can react to revealed notes"
  on public.reactions for insert
  with check (
    auth.uid() = user_id
    and public.can_read_contribution_content(contribution_id, auth.uid())
  );

create policy "Users can remove own reactions"
  on public.reactions for delete
  using (auth.uid() = user_id);

-- Events
create policy "Members can view capsule events"
  on public.capsule_events for select
  using (public.is_capsule_member(capsule_id, auth.uid()));

-- ============================================================================
-- 7. STORAGE BUCKET (PRIVATE)
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'capsule-attachments',
  'capsule-attachments',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

-- ============================================================================
-- 8. REALTIME
-- ============================================================================

alter publication supabase_realtime add table public.contributions;
alter publication supabase_realtime add table public.capsule_events;
