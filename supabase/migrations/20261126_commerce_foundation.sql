create extension if not exists pgcrypto;

alter table public.books add column if not exists file_path text;
alter table public.books add column if not exists updated_at timestamptz not null default now();

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','paid','failed','payment_setup_failed','refunded','cancelled')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  amount_paise bigint not null check (amount_paise >= 0),
  currency text not null default 'INR' check (currency = 'INR'),
  items jsonb not null default '[]'::jsonb,
  razorpay_order_id text unique,
  razorpay_payment_id text,
  paid_at timestamptz,
  confirmation_email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_created_idx on public.orders(user_id, created_at desc);
create index if not exists orders_payment_status_idx on public.orders(payment_status);
alter table public.orders enable row level security;
drop policy if exists "Users can view their own orders" on public.orders;
create policy "Users can view their own orders" on public.orders
  for select to authenticated using (auth.uid() = user_id);

create table if not exists public.support_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (char_length(subject) between 3 and 120),
  message text not null check (char_length(message) between 10 and 3000),
  status text not null default 'open' check (status in ('open','in_progress','resolved','closed')),
  created_at timestamptz not null default now()
);
alter table public.support_requests enable row level security;
drop policy if exists "Users can create their support requests" on public.support_requests;
create policy "Users can create their support requests" on public.support_requests
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can view their support requests" on public.support_requests;
create policy "Users can view their support requests" on public.support_requests
  for select to authenticated using (auth.uid() = user_id);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percentage','fixed')),
  discount_value numeric(10,2) not null check (discount_value > 0),
  max_uses integer,
  used_count integer not null default 0,
  starts_at timestamptz,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.coupons enable row level security;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  review text not null check (char_length(review) between 10 and 1200),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.reviews enable row level security;
drop policy if exists "Public can view published reviews" on public.reviews;
create policy "Public can view published reviews" on public.reviews
  for select to anon, authenticated using (is_published = true);
drop policy if exists "Users can create reviews" on public.reviews;
create policy "Users can create reviews" on public.reviews
  for insert to authenticated with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('study-pdfs','study-pdfs',false,26214400,array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 26214400,
  allowed_mime_types = array['application/pdf'];

-- Assign an admin role to a verified account from Supabase SQL Editor:
-- update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
-- where email = 'YOUR_ADMIN_EMAIL';
