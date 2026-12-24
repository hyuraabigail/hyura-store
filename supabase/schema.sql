-- Run once in the Supabase SQL Editor
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  display_name text not null check (char_length(display_name) between 1 and 50),
  avatar_url text check (char_length(avatar_url) <= 1000),
  provider text,
  created_at timestamptz not null default now(),
  last_login_at timestamptz
);
create table public.admins (user_id uuid primary key references auth.users on delete cascade);

create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create function public.sync_profile() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url, provider, created_at, last_login_at)
  values (new.id, new.email,
    left(coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), 'Pengguna'), 50),
    new.raw_user_meta_data->>'avatar_url', new.raw_app_meta_data->>'provider', new.created_at, new.last_sign_in_at)
  on conflict (id) do update set email = excluded.email, last_login_at = excluded.last_login_at;
  return new;
end $$;
create trigger on_auth_user after insert or update of last_sign_in_at, email on auth.users
  for each row execute function public.sync_profile();

alter table public.profiles enable row level security;
alter table public.admins enable row level security; -- no policies: clients cannot read or write it
revoke all on public.profiles, public.admins from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, avatar_url) on public.profiles to authenticated;
create policy "read own or admin" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create function public.admin_stats() returns json language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return (select json_build_object(
    'total', count(*),
    'google', count(*) filter (where provider = 'google'),
    'recent', count(*) filter (where created_at > now() - interval '7 days'),
    'active', count(*) filter (where last_login_at > now() - interval '30 days')) from public.profiles);
end $$;
revoke execute on function public.admin_stats(), public.is_admin() from public, anon;
grant execute on function public.admin_stats(), public.is_admin() to authenticated;

alter publication supabase_realtime add table public.profiles;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg','image/png','image/webp']);
create policy "avatar read own" on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar insert own" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
