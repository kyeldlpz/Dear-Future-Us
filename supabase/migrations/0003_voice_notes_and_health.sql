-- Migration 0003: Voice notes support, attachment reveal RLS, and anonymized daily metrics
-- Note: Zero private letter text or personal information is ever logged in app_metrics_daily.

-- 1. Extend contribution_attachments for image Polaroids & voice notes (audio)
alter table public.contribution_attachments
  add column if not exists kind text not null default 'image'
    check (kind in ('image', 'audio')),
  add column if not exists duration_seconds integer
    check (duration_seconds is null or (duration_seconds > 0 and duration_seconds <= 120));

-- Replace mime_type constraint to support both images and voice recordings
alter table public.contribution_attachments
  drop constraint if exists contribution_attachments_mime_type_check;

alter table public.contribution_attachments
  add constraint contribution_attachments_mime_type_check
  check (mime_type in (
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'audio/webm',
    'audio/mp4',
    'audio/mpeg',
    'audio/ogg',
    'audio/wav',
    'audio/x-m4a'
  ));

-- Expand file size limit slightly for 60s audio + Polaroids (12 MB) and allow audio MIMEs
update storage.buckets
set file_size_limit = 12582912,
    allowed_mime_types = array[
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'audio/webm',
      'audio/mp4',
      'audio/mpeg',
      'audio/ogg',
      'audio/wav',
      'audio/x-m4a'
    ]
where id = 'capsule-attachments';

-- 2. Allow authorized capsule members to read attachments of revealed notes via storage policies
drop policy if exists "Authorized users can read revealed attachments" on storage.objects;
create policy "Authorized users can read revealed attachments"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'capsule-attachments'
    and exists (
      select 1
      from public.contribution_attachments ca
      where ca.storage_path = storage.objects.name
        and public.can_read_contribution_content(ca.contribution_id, auth.uid())
    )
  );

-- 3. Anonymized daily aggregate metrics (zero PII, zero note text)
create table if not exists public.app_metrics_daily (
  day date not null default current_date,
  event_name text not null check (event_name in (
    'capsule_created',
    'invite_accepted',
    'note_sealed',
    'photo_attached',
    'audio_attached',
    'capsule_opened',
    'recap_viewed',
    'account_deleted'
  )),
  count integer not null default 0 check (count >= 0),
  primary key (day, event_name)
);

alter table public.app_metrics_daily enable row level security;
-- No public select/insert policies: updated strictly via security-definer RPC or service role.

create or replace function public.increment_daily_metric(p_event_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.app_metrics_daily (day, event_name, count)
  values (current_date, p_event_name, 1)
  on conflict (day, event_name)
  do update set count = public.app_metrics_daily.count + 1;
end;
$$;
