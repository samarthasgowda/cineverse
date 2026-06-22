create table public.content_metadata (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  metadata jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.user_follows (
  id uuid default gen_random_uuid() primary key,
  follower_id uuid references public.users(id) on delete cascade not null,
  following_id uuid references public.users(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(follower_id, following_id)
);

create table public.watchlists (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.watchlist_items (
  id uuid default gen_random_uuid() primary key,
  watchlist_id uuid references public.watchlists(id) on delete cascade not null,
  video_id uuid references public.videos(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.user_preferences (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null unique,
  preferences jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.moderation_reports (
  id uuid default gen_random_uuid() primary key,
  reporter_id uuid references public.users(id) on delete set null,
  target_id uuid not null, -- generic target (user, video, review)
  target_type text not null,
  reason text not null,
  status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.copyright_claims (
  id uuid default gen_random_uuid() primary key,
  claimant_id uuid references public.users(id) on delete set null,
  video_id uuid references public.videos(id) on delete cascade not null,
  details text not null,
  status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.content_appeals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  report_id uuid references public.moderation_reports(id) on delete cascade not null,
  reason text not null,
  status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.audit_logs (
  id uuid default gen_random_uuid() primary key,
  admin_id uuid references public.users(id) on delete set null,
  action text not null,
  details jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.activity_feed (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  activity_type text not null,
  activity_data jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.content_metadata enable row level security;
alter table public.user_follows enable row level security;
alter table public.watchlists enable row level security;
alter table public.watchlist_items enable row level security;
alter table public.user_preferences enable row level security;
alter table public.moderation_reports enable row level security;
alter table public.copyright_claims enable row level security;
alter table public.content_appeals enable row level security;
alter table public.audit_logs enable row level security;
alter table public.activity_feed enable row level security;
