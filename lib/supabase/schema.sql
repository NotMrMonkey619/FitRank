-- FitRank Database Schema
-- Run this entire file in your Supabase SQL Editor (under Project > SQL Editor)
-- Safe to re-run — all statements use IF NOT EXISTS / OR REPLACE / DROP IF EXISTS


-- ─── PROFILES ───────────────────────────────────────────────────────────────

create table if not exists public.profiles (
  id             uuid references auth.users on delete cascade primary key,
  username       text unique not null,
  display_name   text,
  age            int check (age >= 18 and age <= 100),
  gender         text check (gender in ('male', 'female')),
  bodyweight_lbs numeric(6,1),
  unit_pref      text default 'imperial' check (unit_pref in ('imperial','metric')),
  created_at     timestamptz default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);


-- ─── FITNESS RESULTS ────────────────────────────────────────────────────────

create table if not exists public.fitness_results (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.profiles(id) on delete cascade not null,
  metric_key  text not null,
  value_raw   numeric not null,
  ratio       numeric,
  percentile  int not null,
  recorded_at timestamptz default now(),
  unique(user_id, metric_key)
);

alter table public.fitness_results enable row level security;

drop policy if exists "Results are publicly viewable" on public.fitness_results;
create policy "Results are publicly viewable"
  on public.fitness_results for select using (true);

drop policy if exists "Users can manage their own results" on public.fitness_results;
create policy "Users can manage their own results"
  on public.fitness_results for all using (auth.uid() = user_id);


-- ─── FRIENDSHIPS ────────────────────────────────────────────────────────────

create table if not exists public.friendships (
  id           uuid primary key default gen_random_uuid(),
  requester_id uuid references public.profiles(id) on delete cascade not null,
  addressee_id uuid references public.profiles(id) on delete cascade not null,
  status       text default 'pending' check (status in ('pending','accepted','declined')),
  created_at   timestamptz default now(),
  unique(requester_id, addressee_id)
);

alter table public.friendships enable row level security;

drop policy if exists "Users can view their own friendships" on public.friendships;
create policy "Users can view their own friendships"
  on public.friendships for select
  using (auth.uid() = requester_id or auth.uid() = addressee_id);

drop policy if exists "Users can send friend requests" on public.friendships;
create policy "Users can send friend requests"
  on public.friendships for insert
  with check (auth.uid() = requester_id);

drop policy if exists "Addressee can update friendship status" on public.friendships;
create policy "Addressee can update friendship status"
  on public.friendships for update
  using (auth.uid() = addressee_id);

drop policy if exists "Either party can delete a friendship" on public.friendships;
create policy "Either party can delete a friendship"
  on public.friendships for delete
  using (auth.uid() = requester_id or auth.uid() = addressee_id);


-- ─── AUTO-CREATE PROFILE ON SIGNUP ──────────────────────────────────────────
-- Must create the function BEFORE the trigger that references it.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Drop first so re-runs don't error
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ─── LEADERBOARD VIEW ───────────────────────────────────────────────────────

create or replace view public.leaderboard as
select
  fr.metric_key,
  fr.value_raw,
  fr.ratio,
  fr.percentile,
  fr.recorded_at,
  p.id          as user_id,
  p.username,
  p.display_name,
  p.age,
  p.gender,
  p.bodyweight_lbs
from public.fitness_results fr
join public.profiles p on p.id = fr.user_id
where p.age is not null
  and p.gender is not null;
