create table public.payments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  amount numeric(10,2) not null,
  status text not null,
  payment_method text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.invoices (
  id uuid default gen_random_uuid() primary key,
  payment_id uuid references public.payments(id) on delete cascade not null,
  invoice_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.credit_transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  amount integer not null,
  transaction_type text not null,
  description text,
  reference_id uuid,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.payments enable row level security;
alter table public.invoices enable row level security;
alter table public.credit_transactions enable row level security;

-- Trigger to auto-update users proposal_credits_balance
create or replace function public.update_proposal_credits_balance()
returns trigger as $$
begin
  update public.users
  set proposal_credits_balance = proposal_credits_balance + new.amount
  where id = new.user_id;
  return new;
end;
$$ language plpgsql;

create trigger on_credit_transaction
  after insert on public.credit_transactions
  for each row execute procedure public.update_proposal_credits_balance();
