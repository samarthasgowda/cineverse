create table public.ai_jobs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  job_type text not null,
  status text default 'pending',
  result_data jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.ai_script_analysis (
  id uuid default gen_random_uuid() primary key,
  job_id uuid references public.ai_jobs(id) on delete cascade not null,
  analysis jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.ai_thumbnail_concepts (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  concepts jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.ai_trailer_timestamps (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  timestamps jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.ai_talent_matches (
  id uuid default gen_random_uuid() primary key,
  job_id uuid references public.ai_jobs(id) on delete cascade not null,
  matches jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.ai_jobs enable row level security;
alter table public.ai_script_analysis enable row level security;
alter table public.ai_thumbnail_concepts enable row level security;
alter table public.ai_trailer_timestamps enable row level security;
alter table public.ai_talent_matches enable row level security;
