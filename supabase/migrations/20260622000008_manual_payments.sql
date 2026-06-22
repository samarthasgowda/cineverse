create table public.payment_requests (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  plan_id text not null,
  amount numeric(10,2) not null,
  utr_number text not null,
  screenshot_url text not null,
  payment_date timestamp with time zone not null,
  notes text,
  status text default 'pending_review',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.verification_requests (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.payment_verifications (
  id uuid default gen_random_uuid() primary key,
  payment_request_id uuid references public.payment_requests(id) on delete cascade not null,
  admin_id uuid references public.users(id) on delete set null,
  action text not null,
  admin_notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.subscription_activations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  plan_id text not null,
  activated_by_admin_id uuid references public.users(id) on delete set null,
  payment_request_id uuid references public.payment_requests(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.payment_requests enable row level security;
alter table public.verification_requests enable row level security;
alter table public.payment_verifications enable row level security;
alter table public.subscription_activations enable row level security;

-- Allow users to read their own payment requests
create policy "Users can view own payment requests" on public.payment_requests
  for select using (auth.uid() = user_id);

-- Allow users to insert their own payment requests
create policy "Users can insert own payment requests" on public.payment_requests
  for insert with check (auth.uid() = user_id);

-- Allow admins to read/update all requests
create policy "Admins can manage payment requests" on public.payment_requests
  for all using (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );
