-- Create a table for public user profiles
create table public.users (
  uid uuid not null references auth.users on delete cascade,
  email text,
  "displayName" text,
  phone text,
  "createdAt" timestamp with time zone,
  "lastLogin" timestamp with time zone,
  providers text[],
  "providerType" text,
  expo_token text,
  
  primary key (uid)
);

-- Set up Row Level Security (RLS)
alter table public.users enable row level security;

-- Allow everyone to read profiles (or restrict to authenticated users)
create policy "Public profiles are viewable by everyone."
  on public.users for select
  using ( true );

-- Function to handle new user signups
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (uid, email, "displayName", phone, "createdAt", "lastLogin", providers, "providerType", expo_token)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.phone,
    new.created_at,
    new.last_sign_in_at,
    array[new.raw_app_meta_data ->> 'provider'],
    new.raw_app_meta_data ->> 'provider',
    new.raw_user_meta_data ->> 'expo_token'
  );
  return new;
end;
$$;

-- Trigger to call the function on new user creation
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- OPTIONAL: Backfill existing users (Run this once if you already have users)
insert into public.users (uid, email, phone, "createdAt", "lastLogin")
select id, email, phone, created_at, last_sign_in_at
from auth.users
on conflict (uid) do nothing;
