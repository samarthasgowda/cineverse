-- Enable pgcrypto extension for gen_random_uuid()
create extension if not exists pgcrypto;

-- USERS TABLE (Extends Supabase Auth)
create table public.users (
  id uuid references auth.users on delete cascade not null primary key,
  email text unique not null,
  full_name text,
  phone text,
  auth_provider text,
  is_verified boolean default false,
  verification_level integer default 1,
  verification_badge text,
  active_plan text default 'free',
  proposal_credits_balance integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- USER ROLES TABLE
create table public.user_roles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  role_name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, role_name)
);

-- PORTFOLIOS TABLE
create table public.portfolios (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null unique,
  bio text,
  profile_photo_url text,
  cover_image_url text,
  skills jsonb default '[]'::jsonb,
  experience jsonb default '[]'::jsonb,
  portfolio_score numeric(3,2) default 0.00,
  social_links jsonb default '{}'::jsonb,
  availability_status text default 'Available',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- VIDEOS TABLE
create table public.videos (
  id uuid default gen_random_uuid() primary key,
  uploader_id uuid references public.users(id) on delete cascade not null,
  title text not null,
  description text,
  genre text,
  sub_genre text,
  language text,
  country text,
  release_year integer,
  visibility text default 'Public',
  video_url text,
  thumbnail_url text,
  trailer_url text,
  runtime_seconds integer,
  age_rating text,
  uploaded_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- VIDEO CREDITS TABLE
create table public.video_credits (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete set null,
  role text not null,
  character_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- REVIEWS TABLE
create table public.reviews (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  reviewer_id uuid references public.users(id) on delete cascade not null,
  audience_score numeric(3,2),
  industry_score numeric(3,2),
  technical_score numeric(3,2),
  improvement_score numeric(3,2),
  overall_score numeric(3,2) not null,
  strengths text,
  weaknesses text,
  suggestions text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(video_id, reviewer_id)
);

-- PROPOSALS TABLE
create table public.proposals (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid references public.users(id) on delete cascade not null,
  receiver_id uuid references public.users(id) on delete cascade not null,
  type text not null,
  status text default 'Pending',
  budget numeric(12,2),
  timeline text,
  project_description text,
  role_offered text,
  attachments jsonb default '[]'::jsonb,
  contract_url text,
  nda_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- SUBSCRIPTIONS TABLE
create table public.subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null unique,
  plan_tier text default 'Free',
  stripe_customer_id text,
  current_period_end timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on all tables
alter table public.users enable row level security;
alter table public.user_roles enable row level security;
alter table public.portfolios enable row level security;
alter table public.videos enable row level security;
alter table public.video_credits enable row level security;
alter table public.reviews enable row level security;
alter table public.proposals enable row level security;
alter table public.subscriptions enable row level security;

-- Basic RLS Policies (can be refined later)
create policy "Public users are viewable by everyone." on public.users for select using (true);
create policy "Users can update own profile." on public.users for update using (auth.uid() = id);

create policy "Portfolios are viewable by everyone." on public.portfolios for select using (true);
create policy "Users can insert their own portfolio." on public.portfolios for insert with check (auth.uid() = user_id);
create policy "Users can update their own portfolio." on public.portfolios for update using (auth.uid() = user_id);

create policy "Videos are viewable by everyone." on public.videos for select using (visibility = 'Public' or auth.uid() = uploader_id);
create policy "Users can insert their own videos." on public.videos for insert with check (auth.uid() = uploader_id);
create policy "Users can update their own videos." on public.videos for update using (auth.uid() = uploader_id);

create policy "Video credits are viewable by everyone." on public.video_credits for select using (true);
create policy "Video uploaders can insert credits." on public.video_credits for insert with check (
  auth.uid() in (select uploader_id from public.videos where id = video_id)
);

create policy "Reviews are viewable by everyone." on public.reviews for select using (true);
create policy "Users can insert reviews." on public.reviews for insert with check (auth.uid() = reviewer_id);
create policy "Users can update own reviews." on public.reviews for update using (auth.uid() = reviewer_id);

create policy "Proposals are viewable by sender or receiver." on public.proposals for select using (auth.uid() = sender_id or auth.uid() = receiver_id);
create policy "Users can insert proposals." on public.proposals for insert with check (auth.uid() = sender_id);
create policy "Participants can update proposals." on public.proposals for update using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "Subscriptions are viewable by owner." on public.subscriptions for select using (auth.uid() = user_id);

-- Function to handle new user signup
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.users (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  
  insert into public.portfolios (user_id)
  values (new.id);
  
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
