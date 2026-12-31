-- Storage RLS policies for private capsule-attachments bucket
-- Path convention: {capsule_id}/{owner_id}/{contribution_id}/{filename}

create policy "Authenticated members can upload own attachments"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'capsule-attachments'
    and (storage.foldername(name))[2] = auth.uid()::text
    and public.is_capsule_member(((storage.foldername(name))[1])::uuid, auth.uid())
  );

create policy "Owners can read own attachments"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'capsule-attachments'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "Owners can delete own attachments"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'capsule-attachments'
    and (storage.foldername(name))[2] = auth.uid()::text
  );
