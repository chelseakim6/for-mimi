-- Good Days — Supabase Schema
-- Run this in your Supabase SQL editor to set up the database

-- Enable RLS
alter default privileges in schema public grant all on tables to postgres, anon, authenticated, service_role;

-- Pets table
create table if not exists pets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  species text not null check (species in ('dog', 'cat', 'rabbit', 'bird', 'other')),
  breed text,
  age_years integer default 0,
  age_months integer default 0,
  photo_url text,
  diagnosis text not null,
  diagnosis_date date not null,
  vet_name text,
  in_treatment boolean default false,
  treatment_types text[] default '{}',
  emotional_state text,
  notification_time time default '19:00:00',
  created_at timestamptz default now() not null
);

-- Check-ins table
create table if not exists checkins (
  id uuid default gen_random_uuid() primary key,
  pet_id uuid references pets(id) on delete cascade not null,
  date date not null,
  appetite_score integer not null check (appetite_score between 0 and 4),
  water_intake text not null check (water_intake in ('normal', 'less', 'barely', 'none')),
  pain_signals text[] default '{}',
  mobility_score text not null check (mobility_score in ('well', 'slower', 'struggling')),
  had_joy_moment boolean default false,
  joy_moment_text text,
  sought_company boolean default false,
  rest_quality text not null check (rest_quality in ('comfortable', 'restless', 'more', 'unsettled')),
  overall_paw_rating integer check (overall_paw_rating between 1 and 5),
  notes text,
  computed_score numeric(4,2) not null check (computed_score between 0 and 10),
  day_type text not null check (day_type in ('good', 'mixed', 'difficult')),
  created_at timestamptz default now() not null,
  unique(pet_id, date)
);

-- AI responses cache
create table if not exists ai_responses (
  id uuid default gen_random_uuid() primary key,
  pet_id uuid references pets(id) on delete cascade not null,
  response_type text not null,
  input_hash text not null,
  response_json jsonb not null,
  created_at timestamptz default now() not null
);

-- Appointments
create table if not exists appointments (
  id uuid default gen_random_uuid() primary key,
  pet_id uuid references pets(id) on delete cascade not null,
  appointment_date timestamptz not null,
  vet_name text,
  prep_generated boolean default false,
  post_visit_notes text,
  medication_changes text,
  next_steps text,
  created_at timestamptz default now() not null
);

-- Memory book entries
create table if not exists memories (
  id uuid default gen_random_uuid() primary key,
  pet_id uuid references pets(id) on delete cascade not null,
  entry_date date not null,
  title text not null,
  body text,
  photo_url text,
  entry_type text not null check (entry_type in ('auto_joy', 'manual', 'milestone')),
  checkin_id uuid references checkins(id) on delete set null,
  created_at timestamptz default now() not null
);

-- Row Level Security Policies
alter table pets enable row level security;
alter table checkins enable row level security;
alter table ai_responses enable row level security;
alter table appointments enable row level security;
alter table memories enable row level security;

-- Pets: users can only see their own pets
create policy "Users can view own pets" on pets for select using (auth.uid() = user_id);
create policy "Users can insert own pets" on pets for insert with check (auth.uid() = user_id);
create policy "Users can update own pets" on pets for update using (auth.uid() = user_id);
create policy "Users can delete own pets" on pets for delete using (auth.uid() = user_id);

-- Checkins: via pet ownership
create policy "Users can manage checkins for their pets" on checkins
  using (pet_id in (select id from pets where user_id = auth.uid()));

-- AI responses: via pet ownership
create policy "Users can manage AI responses for their pets" on ai_responses
  using (pet_id in (select id from pets where user_id = auth.uid()));

-- Appointments: via pet ownership
create policy "Users can manage appointments for their pets" on appointments
  using (pet_id in (select id from pets where user_id = auth.uid()));

-- Memories: via pet ownership
create policy "Users can manage memories for their pets" on memories
  using (pet_id in (select id from pets where user_id = auth.uid()));

-- Indexes for performance
create index if not exists checkins_pet_id_date_idx on checkins(pet_id, date desc);
create index if not exists memories_pet_id_date_idx on memories(pet_id, entry_date desc);
create index if not exists ai_responses_pet_id_type_idx on ai_responses(pet_id, response_type, created_at desc);
