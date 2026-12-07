-- Aaditya Prime Full Supabase Schema
-- Run this in your Supabase SQL Editor when connecting a live Supabase project.

create table if not exists public.mock_tests (
  id text primary key,
  title text not null,
  subtitle text not null,
  exam text not null check (exam in ('JEE', 'NEET')),
  paper_type text not null default 'Mock',
  pyq_level text,
  year_label text,
  is_free boolean not null default true,
  price integer not null default 0,
  is_active boolean not null default true,
  difficulty text not null default 'NTA Level',
  duration_seconds integer not null default 10800,
  total_questions integer not null default 0,
  total_marks integer not null default 0,
  marks_per_correct integer not null default 4,
  negative_marks integer not null default 1,
  subjects text[] not null default array['Physics'],
  created_at timestamptz not null default now()
);

create table if not exists public.questions (
  id text primary key,
  test_id text not null references public.mock_tests(id) on delete cascade,
  question_number integer not null,
  subject text not null,
  topic text not null,
  text text not null,
  options jsonb not null,
  correct_index integer not null check (correct_index between 0 and 3),
  explanation text not null,
  marks integer not null default 4
);

create table if not exists public.app_users (
  id text primary key,
  name text not null,
  phone text unique not null,
  student_class text not null default '12th',
  plan text not null default 'Free' check (plan in ('Free', 'Pro')),
  is_blocked boolean not null default false,
  xp integer not null default 0,
  streak_days integer not null default 1,
  last_claim_date text,
  quizzes_played integer not null default 0,
  focus_minutes integer not null default 0,
  created_at timestamptz not null default now(),
  last_login_at timestamptz not null default now()
);

create table if not exists public.test_attempts (
  id text primary key,
  test_id text not null references public.mock_tests(id) on delete cascade,
  test_title text not null default '',
  exam text not null default 'JEE',
  user_name text,
  user_phone text,
  total_marks integer not null,
  max_marks integer not null,
  correct_count integer not null,
  incorrect_count integer not null,
  unattempted_count integer not null,
  accuracy numeric(5, 2) not null,
  estimated_rank integer not null,
  percentile numeric(5, 2) not null,
  time_taken_seconds integer not null,
  subject_breakdown jsonb not null,
  responses jsonb not null,
  submitted_at timestamptz not null default now()
);

create table if not exists public.pricing_plans (
  id text primary key,
  name text not null,
  price_number integer not null default 0,
  period text not null,
  badge text,
  description text not null,
  features jsonb not null default '[]'::jsonb,
  cta_label text not null default 'Choose Plan',
  sort_order integer not null default 0
);

create table if not exists public.coupons (
  id text primary key,
  code text unique not null,
  discount_percent integer not null check (discount_percent between 1 and 100),
  expiry_date text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id text primary key,
  user_id text,
  user_name text not null,
  user_phone text not null,
  plan_id text not null,
  plan_name text not null,
  amount integer not null,
  original_amount integer not null,
  discount_percent integer not null default 0,
  coupon_code text,
  status text not null default 'paid',
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id text primary key default 'default',
  brand_name text not null default 'Aaditya Prime',
  logo_letter text not null default 'A',
  tagline text not null default 'Padho Prime. Jeeto Prime.',
  hero_headline text not null default 'JEE 2026 - Aaditya Prime',
  hero_subheadline text not null default 'JEE + NEET, Sab Kuch Ek Hi Jagah.',
  announcement_text text not null default ''
);

create table if not exists public.notices (
  id text primary key,
  title text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.community_posts (
  id text primary key,
  author text not null,
  exam text not null,
  tag text not null,
  text text not null,
  likes integer not null default 0,
  replies jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
