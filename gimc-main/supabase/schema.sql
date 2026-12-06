-- GIMC website schema. Run as project owner in Supabase SQL Editor.
-- Frontend uses only the publishable/anon key. Never expose service_role.
create extension if not exists pgcrypto;

create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 email text, full_name text,
 role text not null default 'student' check(role in ('super_admin','gallery_admin','club_admin','student')),
 club_id uuid,
 created_at timestamptz not null default now()
);
create table if not exists public.clubs(
 id uuid primary key default gen_random_uuid(), name text not null, slug text unique not null,
 description text not null default '', logo_url text, created_at timestamptz not null default now()
);
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check(role in ('super_admin','gallery_admin','club_admin','student'));
alter table public.profiles drop constraint if exists profiles_club_id_fkey;
alter table public.profiles add constraint profiles_club_id_fkey foreign key(club_id) references public.clubs(id) on delete set null;
create table if not exists public.notices(
 id uuid primary key default gen_random_uuid(),title text not null,content text not null,
 attachment_url text,published_at timestamptz,created_by uuid references auth.users(id),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create table if not exists public.events(
 id uuid primary key default gen_random_uuid(),club_id uuid references public.clubs(id) on delete set null,
 title text not null,description text not null default '',event_date date not null,image_url text,
 created_by uuid references auth.users(id),created_at timestamptz not null default now()
);
create table if not exists public.gallery(
 id uuid primary key default gen_random_uuid(),club_id uuid references public.clubs(id) on delete cascade,
 image_url text not null,caption text not null default '',taken_at date,
 uploaded_by uuid references auth.users(id),created_at timestamptz not null default now()
);
create table if not exists public.site_content(
 id uuid primary key default gen_random_uuid(),content_key text unique not null,
 content_value jsonb not null default '{}'::jsonb,updated_at timestamptz not null default now(),updated_by uuid references auth.users(id)
);
create table if not exists public.teachers(
 id uuid primary key default gen_random_uuid(),full_name text not null,designation text not null,
 department text,qualification text,photo_url text,verified boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.administration_members(
 id uuid primary key default gen_random_uuid(),full_name text not null,designation text not null,
 category text not null,department text,photo_url text,verified boolean not null default false,
 source_page integer,created_at timestamptz not null default now()
);
create table if not exists public.results_data(
 id uuid primary key default gen_random_uuid(),exam_type text not null,exam_year integer not null,
 total_candidates integer,passed integer,failed integer,gpa5_count integer,pass_percent numeric(5,2),
 source_page integer,verified boolean not null default false,created_at timestamptz not null default now(),
 check(exam_year between 1990 and 2100),check(total_candidates is null or total_candidates>=0),
 check(passed is null or passed>=0),check(failed is null or failed>=0)
);
create table if not exists public.academic_information(
 id uuid primary key default gen_random_uuid(),section_key text unique not null,
 content jsonb not null default '{}'::jsonb,verified boolean not null default false,updated_at timestamptz not null default now()
);
create table if not exists public.admission_information(
 id uuid primary key default gen_random_uuid(),academic_year text not null,content jsonb not null default '{}'::jsonb,
 verified boolean not null default false,updated_at timestamptz not null default now()
);
create index if not exists notices_pub_idx on public.notices(published_at desc);
create index if not exists gallery_taken_idx on public.gallery(taken_at desc,created_at desc);
create index if not exists events_date_idx on public.events(event_date desc);
create index if not exists teachers_verified_idx on public.teachers(verified,full_name);
create index if not exists results_year_idx on public.results_data(exam_year desc);
create unique index if not exists results_exam_year_uidx on public.results_data(exam_type,exam_year);

create or replace function public.current_role() returns text language sql stable security definer set search_path=public as $$ select role from public.profiles where id=auth.uid() $$;
create or replace function public.current_club_id() returns uuid language sql stable security definer set search_path=public as $$ select club_id from public.profiles where id=auth.uid() $$;
create or replace function public.is_super_admin() returns boolean language sql stable security definer set search_path=public as $$ select coalesce(public.current_role()='super_admin',false) $$;
create or replace function public.is_gallery_manager() returns boolean language sql stable security definer set search_path=public as $$ select coalesce(public.current_role() in ('super_admin','gallery_admin'),false) $$;
create or replace function public.can_manage_club(target uuid) returns boolean language sql stable security definer set search_path=public as $$ select public.is_super_admin() or (public.current_role()='club_admin' and target is not null and public.current_club_id()=target) $$;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id,email,full_name,role) values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',''),'student') on conflict(id) do nothing; return new; end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create or replace function public.set_staff_role(target_user uuid,new_role text,target_club uuid default null) returns void
language plpgsql security definer set search_path=public as $$
begin
 if not public.is_super_admin() then raise exception 'Super Admin permission required'; end if;
 if new_role not in ('super_admin','gallery_admin','club_admin','student') then raise exception 'Invalid role'; end if;
 if new_role='club_admin' and target_club is null then raise exception 'Club Admin must have a club'; end if;
 update public.profiles set role=new_role,club_id=case when new_role='club_admin' then target_club else null end where id=target_user;
 if not found then raise exception 'Profile not found'; end if;
end $$;
revoke all on function public.set_staff_role(uuid,text,uuid) from public,anon;
grant execute on function public.set_staff_role(uuid,text,uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.clubs enable row level security;
alter table public.notices enable row level security;
alter table public.events enable row level security;
alter table public.gallery enable row level security;
alter table public.site_content enable row level security;
alter table public.teachers enable row level security;
alter table public.administration_members enable row level security;
alter table public.results_data enable row level security;
alter table public.academic_information enable row level security;
alter table public.admission_information enable row level security;
-- Profiles cannot self-promote. Role changes only through Super Admin controlled function.
create policy "profile self or super select" on public.profiles for select using(id=auth.uid() or public.is_super_admin());
create policy "profile self safe update" on public.profiles for update using(id=auth.uid() and role='student') with check(id=auth.uid() and role='student' and club_id is null);
create policy "super profile management" on public.profiles for all using(public.is_super_admin()) with check(public.is_super_admin());
create policy "public clubs read" on public.clubs for select using(true);
create policy "super clubs manage" on public.clubs for all using(public.is_super_admin()) with check(public.is_super_admin());
create policy "published notices read" on public.notices for select using((published_at is not null and published_at<=now()) or public.is_super_admin());
create policy "super notices manage" on public.notices for all using(public.is_super_admin()) with check(public.is_super_admin());
create policy "public events read" on public.events for select using(true);
create policy "event insert scoped" on public.events for insert with check(public.is_super_admin() or (public.current_role()='club_admin' and club_id=public.current_club_id()));
create policy "event update scoped" on public.events for update using(public.can_manage_club(club_id)) with check(public.can_manage_club(club_id));
create policy "event delete scoped" on public.events for delete using(public.can_manage_club(club_id));
create policy "public gallery read" on public.gallery for select using(true);
create policy "gallery manager insert" on public.gallery for insert with check(public.is_gallery_manager() or (public.current_role()='club_admin' and club_id=public.current_club_id()));
create policy "gallery manager update" on public.gallery for update using(public.is_gallery_manager() or public.can_manage_club(club_id)) with check(public.is_gallery_manager() or public.can_manage_club(club_id));
create policy "gallery manager delete" on public.gallery for delete using(public.is_gallery_manager() or public.can_manage_club(club_id));
create policy "public site content read" on public.site_content for select using(true);
create policy "super site content manage" on public.site_content for all using(public.is_super_admin()) with check(public.is_super_admin());
create policy "verified teachers read" on public.teachers for select using(verified or public.is_super_admin());
create policy "super teachers manage" on public.teachers for all using(public.is_super_admin()) with check(public.is_super_admin());
create policy "verified admin directory read" on public.administration_members for select using(verified or public.is_super_admin());
create policy "super admin directory manage" on public.administration_members for all using(public.is_super_admin()) with check(public.is_super_admin());
create policy "verified results read" on public.results_data for select using(verified or public.is_super_admin());
create policy "super results manage" on public.results_data for all using(public.is_super_admin()) with check(public.is_super_admin());
create policy "verified academic info read" on public.academic_information for select using(verified or public.is_super_admin());
create policy "super academic info manage" on public.academic_information for all using(public.is_super_admin()) with check(public.is_super_admin());
create policy "verified admission info read" on public.admission_information for select using(verified or public.is_super_admin());
create policy "super admission info manage" on public.admission_information for all using(public.is_super_admin()) with check(public.is_super_admin());

-- Public college gallery: 4 MB/image. Storage quotas are also constrained by the Supabase plan.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('gimc-gallery','gimc-gallery',true,4194304,array['image/jpeg','image/png','image/webp','image/gif','image/avif'])
on conflict(id) do update set public=true,file_size_limit=4194304,allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif','image/avif'];
create policy "public read gallery media" on storage.objects for select using(bucket_id='gimc-gallery');
create policy "gallery managers upload" on storage.objects for insert with check(bucket_id='gimc-gallery' and public.is_gallery_manager());
create policy "gallery managers update" on storage.objects for update using(bucket_id='gimc-gallery' and public.is_gallery_manager()) with check(bucket_id='gimc-gallery' and public.is_gallery_manager());
create policy "gallery managers delete" on storage.objects for delete using(bucket_id='gimc-gallery' and public.is_gallery_manager());
-- Hero media intentionally has no application MIME allow-list or bucket-specific file cap.
-- Supabase project/plan global limits still apply; browser playback depends on supported codecs/formats.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('gimc-hero','gimc-hero',true,null,null) on conflict(id) do update set public=true,file_size_limit=null,allowed_mime_types=null;
create policy "public read hero media" on storage.objects for select using(bucket_id='gimc-hero');
create policy "super upload hero media" on storage.objects for insert with check(bucket_id='gimc-hero' and public.is_super_admin());
create policy "super delete hero media" on storage.objects for delete using(bucket_id='gimc-hero' and public.is_super_admin());

insert into public.clubs(name,slug,description) values
('Science Club of GIMC','science-club','বিজ্ঞানচর্চা ও অনুসন্ধান।'),
('GIMC Photography Club','photography-club','ক্যাম্পাস ও শিক্ষাজীবনের আলোকচিত্র।') on conflict(slug) do nothing;

-- ONE-TIME BOOTSTRAP: create the Auth user first, then run as project owner:
-- update public.profiles set role='super_admin',club_id=null where email='YOUR_ADMIN_EMAIL';
-- Create a gallery-only administrator (Super Admin only):
-- select private.set_staff_role('AUTH_USER_UUID','gallery_admin',null);
-- Optional club administrator: select public.set_staff_role('AUTH_USER_UUID','club_admin','CLUB_UUID');
-- Upgrade helpers for an existing earlier GIMC schema:
alter table public.gallery add column if not exists taken_at date;
alter table public.results_data add column if not exists ssc_gpa5_admitted integer;
alter table public.results_data add column if not exists hsc_gpa5_count integer;


-- SECURITY HARDENING (December 2026)
-- Keep authorization helpers outside PostgREST's exposed public schema.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

alter function public."current_role"() set schema private;
alter function public.current_club_id() set schema private;
alter function public.is_super_admin() set schema private;
alter function public.is_gallery_manager() set schema private;
alter function public.can_manage_club(uuid) set schema private;
alter function public.handle_new_user() set schema private;
alter function public.set_staff_role(uuid,text,uuid) set schema private;

create or replace function private.current_role()
returns text language sql stable security definer set search_path=''
as $$ select role from public.profiles where id=(select auth.uid()) $$;
create or replace function private.current_club_id()
returns uuid language sql stable security definer set search_path=''
as $$ select club_id from public.profiles where id=(select auth.uid()) $$;
create or replace function private.is_super_admin()
returns boolean language sql stable security definer set search_path=''
as $$ select coalesce(private.current_role()='super_admin',false) $$;
create or replace function private.is_gallery_manager()
returns boolean language sql stable security definer set search_path=''
as $$ select coalesce(private.current_role() in ('super_admin','gallery_admin'),false) $$;
create or replace function private.can_manage_club(target uuid)
returns boolean language sql stable security definer set search_path=''
as $$ select private.is_super_admin() or (private.current_role()='club_admin' and target is not null and private.current_club_id()=target) $$;
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
 insert into public.profiles(id,email,full_name,role)
 values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',''),'student')
 on conflict(id) do nothing;
 return new;
end
$$;
create or replace function private.set_staff_role(target_user uuid,new_role text,target_club uuid default null)
returns void language plpgsql security definer set search_path=''
as $$
begin
 if not private.is_super_admin() then raise exception 'Super Admin permission required'; end if;
 if new_role not in ('super_admin','gallery_admin','club_admin','student') then raise exception 'Invalid role'; end if;
 if new_role='club_admin' and target_club is null then raise exception 'Club Admin must have a club'; end if;
 update public.profiles set role=new_role,club_id=case when new_role='club_admin' then target_club else null end where id=target_user;
 if not found then raise exception 'Profile not found'; end if;
end
$$;

revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.current_role() to anon, authenticated;
grant execute on function private.current_club_id() to anon, authenticated;
grant execute on function private.is_super_admin() to anon, authenticated;
grant execute on function private.is_gallery_manager() to anon, authenticated;
grant execute on function private.can_manage_club(uuid) to anon, authenticated;
alter default privileges in schema private revoke execute on functions from public;

alter policy "profile self or super select" on public.profiles to authenticated;
alter policy "profile self safe update" on public.profiles to authenticated;
alter policy "super profile management" on public.profiles to authenticated;
alter policy "super clubs manage" on public.clubs to authenticated;
alter policy "super notices manage" on public.notices to authenticated;
alter policy "event insert scoped" on public.events to authenticated;
alter policy "event update scoped" on public.events to authenticated;
alter policy "event delete scoped" on public.events to authenticated;
alter policy "gallery manager insert" on public.gallery to authenticated;
alter policy "gallery manager update" on public.gallery to authenticated;
alter policy "gallery manager delete" on public.gallery to authenticated;
alter policy "super site content manage" on public.site_content to authenticated;
alter policy "super teachers manage" on public.teachers to authenticated;
alter policy "super admin directory manage" on public.administration_members to authenticated;
alter policy "super results manage" on public.results_data to authenticated;
alter policy "super academic info manage" on public.academic_information to authenticated;
alter policy "super admission info manage" on public.admission_information to authenticated;

drop policy if exists "public read gallery media" on storage.objects;
drop policy if exists "public read gimc media" on storage.objects;
drop policy if exists "public read hero media" on storage.objects;
create policy "public download gallery media only" on storage.objects for select to anon, authenticated
using (bucket_id='gimc-gallery' and storage.allow_any_operation(array['object.get_authenticated_info','object.get_authenticated']));
create policy "public download gimc media only" on storage.objects for select to anon, authenticated
using (bucket_id='gimc-public' and storage.allow_any_operation(array['object.get_authenticated_info','object.get_authenticated']));
create policy "public download hero media only" on storage.objects for select to anon, authenticated
using (bucket_id='gimc-hero' and storage.allow_any_operation(array['object.get_authenticated_info','object.get_authenticated']));

drop policy if exists "gallery managers upload" on storage.objects;
drop policy if exists "gallery managers update" on storage.objects;
drop policy if exists "gallery managers delete" on storage.objects;
create policy "gallery managers upload" on storage.objects for insert to authenticated
with check(bucket_id='gimc-gallery' and private.is_gallery_manager());
create policy "gallery managers update" on storage.objects for update to authenticated
using(bucket_id='gimc-gallery' and private.is_gallery_manager())
with check(bucket_id='gimc-gallery' and private.is_gallery_manager());
create policy "gallery managers delete" on storage.objects for delete to authenticated
using(bucket_id='gimc-gallery' and private.is_gallery_manager());

drop policy if exists "super admin upload media" on storage.objects;
drop policy if exists "club admin upload own folder" on storage.objects;
drop policy if exists "admins delete own media" on storage.objects;
drop policy if exists "super update gimc media" on storage.objects;
create policy "super admin upload media" on storage.objects for insert to authenticated
with check(bucket_id='gimc-public' and private.is_super_admin());
create policy "club admin upload own folder" on storage.objects for insert to authenticated
with check(bucket_id='gimc-public' and private.current_role()='club_admin' and (storage.foldername(name))[1]=private.current_club_id()::text);
create policy "admins delete own media" on storage.objects for delete to authenticated
using(bucket_id='gimc-public' and (private.is_super_admin() or (private.current_role()='club_admin' and (storage.foldername(name))[1]=private.current_club_id()::text)));
create policy "super update gimc media" on storage.objects for update to authenticated
using(bucket_id='gimc-public' and private.is_super_admin())
with check(bucket_id='gimc-public' and private.is_super_admin());

drop policy if exists "super upload hero media" on storage.objects;
drop policy if exists "super delete hero media" on storage.objects;
drop policy if exists "super update hero media" on storage.objects;
create policy "super upload hero media" on storage.objects for insert to authenticated
with check(bucket_id='gimc-hero' and private.is_super_admin());
create policy "super update hero media" on storage.objects for update to authenticated
using(bucket_id='gimc-hero' and private.is_super_admin())
with check(bucket_id='gimc-hero' and private.is_super_admin());
create policy "super delete hero media" on storage.objects for delete to authenticated
using(bucket_id='gimc-hero' and private.is_super_admin());

update storage.buckets set file_size_limit=26214400,
allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif','image/avif','audio/mpeg','audio/wav','audio/ogg','video/mp4','video/webm','application/pdf']
where id in ('gimc-hero','gimc-public');
-- Super Admin role management is intentionally kept inside the private schema.
-- Use private.set_staff_role('AUTH_USER_UUID','gallery_admin',null) only from trusted SQL Editor.
