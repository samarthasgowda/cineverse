create table public.video_ratings (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  score numeric(3,2) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.video_reviews (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  reviewer_id uuid references public.users(id) on delete cascade not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.review_feedback (
  id uuid default gen_random_uuid() primary key,
  review_id uuid references public.video_reviews(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  is_helpful boolean not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.ai_video_summaries (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  summary text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.recommendation_weights (
  id uuid default gen_random_uuid() primary key,
  factor text not null,
  weight numeric(3,2) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.trending_videos (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  trend_score numeric(5,2) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.video_ratings enable row level security;
alter table public.video_reviews enable row level security;
alter table public.review_feedback enable row level security;
alter table public.ai_video_summaries enable row level security;
alter table public.recommendation_weights enable row level security;
alter table public.trending_videos enable row level security;

create policy "Public read" on public.video_ratings for select using (true);
create policy "Public read" on public.video_reviews for select using (true);
create policy "Public read" on public.ai_video_summaries for select using (true);
create policy "Public read" on public.trending_videos for select using (true);
