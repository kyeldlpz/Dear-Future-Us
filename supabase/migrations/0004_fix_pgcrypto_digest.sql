-- Fix accept_capsule_invitation on Supabase where pgcrypto lives in the `extensions` schema
create extension if not exists pgcrypto with schema extensions;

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
