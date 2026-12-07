create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'customer'
    check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  constraint profiles_full_name_length check (
    full_name is null or char_length(btrim(full_name)) between 2 and 120
  )
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  customer_name text not null,
  phone text not null,
  email text,
  service text not null,
  delivery_location text not null,
  quantity text,
  message text,
  status text not null default 'new'
    check (status in ('new', 'in_progress', 'completed')),
  created_at timestamptz not null default now(),
  constraint enquiries_customer_name_length check (
    char_length(btrim(customer_name)) between 2 and 120
  ),
  constraint enquiries_phone_format check (
    phone ~ '^[+0-9 ()-]{7,20}$'
    and char_length(regexp_replace(phone, '[^0-9]', '', 'g')) between 7 and 15
  ),
  constraint enquiries_email_format check (
    email is null or (
      char_length(email) <= 254
      and email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
    )
  ),
  constraint enquiries_service_available check (
    service in ('Soil Excavation & Loading', 'Soil Transportation')
  ),
  constraint enquiries_location_length check (
    char_length(btrim(delivery_location)) between 2 and 200
  ),
  constraint enquiries_quantity_length check (
    quantity is null or char_length(btrim(quantity)) <= 80
  ),
  constraint enquiries_message_length check (
    message is null or char_length(btrim(message)) <= 3000
  )
);

create index enquiries_user_created_at_idx
  on public.enquiries (user_id, created_at desc);
create index enquiries_status_created_at_idx
  on public.enquiries (status, created_at desc);

alter table public.profiles enable row level security;
alter table public.enquiries enable row level security;

revoke all on table public.profiles from public, anon, authenticated;
revoke all on table public.enquiries from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (full_name) on table public.profiles to authenticated;
grant select on table public.enquiries to authenticated;
grant insert (
  user_id,
  customer_name,
  phone,
  email,
  service,
  delivery_location,
  quantity,
  message
) on table public.enquiries to authenticated;

create policy "Customers can read their own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Customers can update their own profile name"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Customers can read their own enquiries"
  on public.enquiries
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Customers can create enquiries for themselves"
  on public.enquiries
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create function public.create_customer_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.create_customer_profile() from public, anon, authenticated;

create trigger on_auth_user_created_create_profile
  after insert on auth.users
  for each row execute function public.create_customer_profile();

insert into public.profiles (id)
select id
from auth.users
on conflict (id) do nothing;
