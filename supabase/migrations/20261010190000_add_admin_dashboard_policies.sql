-- Admin access is granted only through trusted app_metadata, never profiles.role
-- or user-editable user_metadata. Assign this claim only as a trusted project
-- administrator using Supabase Auth Admin API or the SQL Editor.

grant select on table public.profiles to authenticated;
grant select on table public.enquiries to authenticated;
grant update (status) on table public.enquiries to authenticated;

create function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create policy "Administrators can read all customer profiles"
  on public.profiles
  for select
  to authenticated
  using ((select public.is_admin()));

create policy "Administrators can read all enquiries"
  on public.enquiries
  for select
  to authenticated
  using ((select public.is_admin()));

create policy "Administrators can update enquiry status"
  on public.enquiries
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));
