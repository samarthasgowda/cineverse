create table public.proposal_events (
  id uuid default gen_random_uuid() primary key,
  proposal_id uuid references public.proposals(id) on delete cascade not null,
  event_type text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.casting_calls (
  id uuid default gen_random_uuid() primary key,
  creator_id uuid references public.users(id) on delete cascade not null,
  title text not null,
  description text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.casting_applications (
  id uuid default gen_random_uuid() primary key,
  casting_call_id uuid references public.casting_calls(id) on delete cascade not null,
  applicant_id uuid references public.users(id) on delete cascade not null,
  status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.collaboration_requests (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid references public.users(id) on delete cascade not null,
  receiver_id uuid references public.users(id) on delete cascade not null,
  status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.industry_crm (
  id uuid default gen_random_uuid() primary key,
  owner_id uuid references public.users(id) on delete cascade not null,
  contact_id uuid references public.users(id) on delete cascade not null,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.user_availability (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  is_available boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.messages (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid references public.users(id) on delete cascade not null,
  receiver_id uuid references public.users(id) on delete cascade not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  type text not null,
  message text not null,
  is_read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.proposal_events enable row level security;
alter table public.casting_calls enable row level security;
alter table public.casting_applications enable row level security;
alter table public.collaboration_requests enable row level security;
alter table public.industry_crm enable row level security;
alter table public.user_availability enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
