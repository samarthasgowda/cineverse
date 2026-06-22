create table public.verification_scores (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  score numeric(5,2) default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.verification_applications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.creator_rankings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  rank_tier text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.genre_rating_templates (
  id uuid default gen_random_uuid() primary key,
  genre text not null,
  weights jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.review_categories (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.roles_master (
  id uuid default gen_random_uuid() primary key,
  role_name text not null unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.proposal_credits (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  amount integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.festivals (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.festival_submissions (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  festival_id uuid references public.festivals(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.festival_awards (
  id uuid default gen_random_uuid() primary key,
  submission_id uuid references public.festival_submissions(id) on delete cascade not null,
  award_name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.talent_discovery_scores (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  score numeric(5,2) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.audience_sentiment_scores (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  sentiment_score numeric(5,2) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.credits (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete set null,
  role_id uuid references public.roles_master(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.verification_scores enable row level security;
alter table public.verification_applications enable row level security;
alter table public.creator_rankings enable row level security;
alter table public.genre_rating_templates enable row level security;
alter table public.review_categories enable row level security;
alter table public.roles_master enable row level security;
alter table public.proposal_credits enable row level security;
alter table public.festivals enable row level security;
alter table public.festival_submissions enable row level security;
alter table public.festival_awards enable row level security;
alter table public.talent_discovery_scores enable row level security;
alter table public.audience_sentiment_scores enable row level security;
alter table public.credits enable row level security;

create policy "Public read" on public.verification_scores for select using (true);
create policy "Public read" on public.creator_rankings for select using (true);
create policy "Public read" on public.roles_master for select using (true);
create policy "Public read" on public.festivals for select using (true);
create policy "Public read" on public.festival_submissions for select using (true);
create policy "Public read" on public.festival_awards for select using (true);
create policy "Public read" on public.credits for select using (true);
