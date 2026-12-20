-- PySprint PostgreSQL / Supabase Schema
-- Run this in Supabase SQL Editor when deploying with Supabase.

create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  password_hash text,
  display_name text not null,
  avatar text not null default 'PS',
  avatar_color text not null default '#2563EB',
  is_guest boolean not null default false,
  role text not null default 'learner',
  python_level text default 'beginner',
  learning_goal text default 'logic',
  daily_study_hours int default 4,
  study_mode text default 'solo',
  onboarding_completed boolean not null default false,
  xp int not null default 0,
  streak_days int not null default 0,
  longest_streak int not null default 0,
  last_active_date text,
  theme text not null default 'light',
  reduced_motion boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  lesson_slug text not null,
  day_number int not null,
  completed boolean not null default false,
  active_tab text not null default 'learn',
  saved_code text,
  time_spent_seconds int not null default 0,
  predict_answered boolean not null default false,
  predict_correct boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique(user_id, lesson_slug)
);

create table if not exists public.problem_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  problem_slug text not null,
  day_number int not null,
  topic text not null,
  difficulty text not null,
  code text not null,
  language text not null default 'python',
  status text not null, -- accepted | wrong_answer | runtime_error | syntax_error | timeout
  passed_tests int not null default 0,
  total_tests int not null default 0,
  runtime_ms int not null default 0,
  hints_used int not null default 0,
  independent boolean not null default true,
  thinking_notes text,
  error_message text,
  created_at timestamptz not null default now()
);

create table if not exists public.problem_drafts (
  user_id uuid not null references public.users(id) on delete cascade,
  problem_slug text not null,
  code text not null default '',
  scratchpad text not null default '',
  hints_unlocked int not null default 0,
  updated_at timestamptz not null default now(),
  primary key(user_id, problem_slug)
);

create table if not exists public.code_snippets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  code text not null,
  stdin_text text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  item_type text not null, -- lesson | problem | debugging | interview | note
  item_slug text not null,
  title text not null,
  subtitle text not null default '',
  created_at timestamptz not null default now(),
  unique(user_id, item_type, item_slug)
);

create table if not exists public.user_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  content text not null,
  day_number int,
  topic text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  assessment_slug text not null,
  title text not null,
  score_percent int not null,
  passed boolean not null,
  correct_count int not null,
  total_count int not null,
  answers_json jsonb not null default '{}'::jsonb,
  topic_scores_json jsonb not null default '{}'::jsonb,
  time_taken_seconds int not null default 0,
  completed_at timestamptz not null default now()
);

create table if not exists public.assessment_drafts (
  user_id uuid not null references public.users(id) on delete cascade,
  assessment_slug text not null,
  answers_json jsonb not null default '{}'::jsonb,
  flagged_json jsonb not null default '[]'::jsonb,
  remaining_seconds int not null default 1800,
  updated_at timestamptz not null default now(),
  primary key(user_id, assessment_slug)
);

create table if not exists public.debugging_progress (
  user_id uuid not null references public.users(id) on delete cascade,
  debug_slug text not null,
  completed boolean not null default false,
  saved_code text,
  attempts int not null default 0,
  completed_at timestamptz,
  primary key(user_id, debug_slug)
);

create table if not exists public.project_progress (
  user_id uuid not null references public.users(id) on delete cascade,
  project_slug text not null,
  completed_milestones_json jsonb not null default '[]'::jsonb,
  saved_code text,
  completed boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key(user_id, project_slug)
);

create table if not exists public.study_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  invite_code text unique not null,
  created_by uuid not null references public.users(id) on delete cascade,
  daily_target_problems int not null default 5,
  created_at timestamptz not null default now()
);

create table if not exists public.study_group_members (
  group_id uuid not null references public.study_groups(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  primary key(group_id, user_id)
);

create table if not exists public.study_group_messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.study_groups(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.friend_challenges (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.study_groups(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete cascade,
  title text not null,
  problem_slug text not null,
  due_date text,
  created_at timestamptz not null default now()
);

create table if not exists public.study_room_presenter (
  group_id uuid primary key references public.study_groups(id) on delete cascade,
  presenter_user_id uuid not null references public.users(id) on delete cascade,
  lesson_slug text not null default 'd1-variables-data-types',
  step_index int not null default 1,
  is_playing boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  event_key text not null,
  amount int not null,
  reason text not null,
  created_at timestamptz not null default now(),
  unique(user_id, event_key)
);

create table if not exists public.daily_activity (
  user_id uuid not null references public.users(id) on delete cascade,
  activity_date text not null,
  seconds_spent int not null default 0,
  problems_solved int not null default 0,
  lessons_completed int not null default 0,
  xp_earned int not null default 0,
  primary key(user_id, activity_date)
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references public.users(id) on delete cascade,
  certificate_code text unique not null,
  holder_name text not null,
  completion_percent int not null,
  problems_solved int not null,
  average_score int not null,
  issued_at timestamptz not null default now()
);

-- Enable RLS on all tables for production security
alter table public.users enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.problem_submissions enable row level security;
alter table public.bookmarks enable row level security;
alter table public.user_notes enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.study_groups enable row level security;
alter table public.study_group_members enable row level security;
alter table public.study_group_messages enable row level security;
alter table public.study_room_presenter enable row level security;
alter table public.xp_events enable row level security;
alter table public.certificates enable row level security;
